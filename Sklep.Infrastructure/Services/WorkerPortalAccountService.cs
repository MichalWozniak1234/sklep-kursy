using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Workers;

namespace Sklep.Infrastructure.Services;

public class WorkerPortalAccountService : IWorkerPortalAccountService
{
    private readonly SklepDbContext _context;
    private readonly UserManager<User> _userManager;
    private readonly IEmployeeEmailGenerator _employeeEmailGenerator;
    private readonly IWorkerRepository _workerRepository;

    public WorkerPortalAccountService(
        SklepDbContext context,
        UserManager<User> userManager,
        IEmployeeEmailGenerator employeeEmailGenerator,
        IWorkerRepository workerRepository)
    {
        _context = context;
        _userManager = userManager;
        _employeeEmailGenerator = employeeEmailGenerator;
        _workerRepository = workerRepository;
    }

    public async Task<CreateWorkerPortalAccountResultDto> CreatePortalAccountAsync(int workerId)
    {
        var worker = await _context.Workers
            .FirstOrDefaultAsync(item => item.Id == workerId && !item.IsDeleted);

        if (worker is null)
        {
            throw new InvalidOperationException("Pracownik nie istnieje.");
        }

        if (!string.IsNullOrWhiteSpace(worker.UserId))
        {
            throw new InvalidOperationException("Pracownik ma juz konto portalu.");
        }

        if (string.IsNullOrWhiteSpace(worker.FirstName) || string.IsNullOrWhiteSpace(worker.LastName))
        {
            throw new InvalidOperationException("Uzupelnij imie i nazwisko pracownika przed utworzeniem konta.");
        }

        var institutionalEmail = await _employeeEmailGenerator.GenerateUniqueInstitutionalEmailAsync(
            worker.FirstName,
            worker.LastName);
        var temporaryPassword = TemporaryPasswordGenerator.Generate();

        await using var transaction = await _context.Database.BeginTransactionAsync();

        var existingUser = await _userManager.FindByEmailAsync(institutionalEmail);
        if (existingUser is not null && !existingUser.IsDeleted)
        {
            throw new InvalidOperationException(
                $"Konto z adresem {institutionalEmail} juz istnieje w systemie.");
        }

        var portalUser = new User
        {
            Id = Guid.NewGuid().ToString(),
            UserName = institutionalEmail,
            Email = institutionalEmail,
            EmailConfirmed = true,
            IsActive = true
        };

        var createResult = await _userManager.CreateAsync(portalUser, temporaryPassword);
        ThrowIfFailed(createResult);

        var addRoleResult = await _userManager.AddToRoleAsync(portalUser, RoleNames.Employee);
        ThrowIfFailed(addRoleResult);

        worker.InstitutionalEmail = institutionalEmail;
        worker.UserId = portalUser.Id;

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        var workerForm = await _workerRepository.GetWorkerFormByIdAsync(workerId)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac danych pracownika.");

        return new CreateWorkerPortalAccountResultDto
        {
            InstitutionalEmail = institutionalEmail,
            TemporaryPassword = temporaryPassword,
            Worker = workerForm
        };
    }

    private static void ThrowIfFailed(IdentityResult result)
    {
        if (result.Succeeded)
        {
            return;
        }

        var message = string.Join(" ", result.Errors.Select(error => error.Description));
        throw new InvalidOperationException(message);
    }
}
