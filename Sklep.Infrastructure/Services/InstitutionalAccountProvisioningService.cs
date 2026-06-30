using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Services.InstitutionalAccounts;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Students;
using Sklep.Models.Options;

namespace Sklep.Infrastructure.Services;

public class InstitutionalAccountProvisioningService : IInstitutionalAccountProvisioningService
{
    private readonly SklepDbContext _context;
    private readonly Microsoft365Options _options;
    private readonly PendingInstitutionalAccountProvisioner _pendingProvisioner;
    private readonly IMicrosoftGraphInstitutionalAccountProvisioner _graphProvisioner;
    private readonly InstitutionalAccountPasswordProtector _passwordProtector;
    private readonly ILogger<InstitutionalAccountProvisioningService> _logger;

    public InstitutionalAccountProvisioningService(
        SklepDbContext context,
        IOptions<Microsoft365Options> options,
        PendingInstitutionalAccountProvisioner pendingProvisioner,
        IMicrosoftGraphInstitutionalAccountProvisioner graphProvisioner,
        InstitutionalAccountPasswordProtector passwordProtector,
        ILogger<InstitutionalAccountProvisioningService> logger)
    {
        _context = context;
        _options = options.Value;
        _pendingProvisioner = pendingProvisioner;
        _graphProvisioner = graphProvisioner;
        _passwordProtector = passwordProtector;
        _logger = logger;
    }

    public async Task<InstitutionalAccountProvisioningResult> ProvisionStudentAccountAsync(
        InstitutionalAccountProvisioningRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.StudentProfileId <= 0 ||
            string.IsNullOrWhiteSpace(request.InstitutionalEmail) ||
            string.IsNullOrWhiteSpace(request.TemporaryPassword))
        {
            return new InstitutionalAccountProvisioningResult
            {
                Status = (int)InstitutionalAccountProvisioningStatus.Failed,
                Message = "Nieprawidłowe dane do utworzenia konta instytucjonalnego."
            };
        }

        var studentProfile = await _context.StudentProfiles
            .AsNoTracking()
            .FirstOrDefaultAsync(
                profile => profile.Id == request.StudentProfileId && !profile.IsDeleted,
                cancellationToken);

        if (studentProfile is null)
        {
            return new InstitutionalAccountProvisioningResult
            {
                Status = (int)InstitutionalAccountProvisioningStatus.Failed,
                Message = "Nie znaleziono profilu studenta."
            };
        }

        if (studentProfile.InstitutionalAccountProvisioningStatus == InstitutionalAccountProvisioningStatus.Provisioned)
        {
            return new InstitutionalAccountProvisioningResult
            {
                Status = (int)InstitutionalAccountProvisioningStatus.Provisioned,
                WasProvisioned = true,
                AzureObjectId = studentProfile.InstitutionalAccountAzureObjectId,
                Message = "Konto instytucjonalne zostało już utworzone w Azure AD."
            };
        }

        if (!_options.Enabled)
        {
            return await _pendingProvisioner.RegisterPendingAccountAsync(request, cancellationToken);
        }

        return await ProvisionViaMicrosoftGraphAsync(request, cancellationToken);
    }

    public async Task<InstitutionalAccountProvisioningResult> RetryFailedProvisioningAsync(
        int studentProfileId,
        CancellationToken cancellationToken = default)
    {
        var studentProfile = await _context.StudentProfiles
            .AsNoTracking()
            .FirstOrDefaultAsync(
                profile => profile.Id == studentProfileId && !profile.IsDeleted,
                cancellationToken);

        if (studentProfile is null)
        {
            return new InstitutionalAccountProvisioningResult
            {
                Status = (int)InstitutionalAccountProvisioningStatus.Failed,
                Message = "Nie znaleziono profilu studenta."
            };
        }

        if (studentProfile.InstitutionalAccountProvisioningStatus == InstitutionalAccountProvisioningStatus.Provisioned)
        {
            return new InstitutionalAccountProvisioningResult
            {
                Status = (int)InstitutionalAccountProvisioningStatus.Provisioned,
                WasProvisioned = true,
                AzureObjectId = studentProfile.InstitutionalAccountAzureObjectId,
                Message = "Konto instytucjonalne jest już aktywne."
            };
        }

        if (string.IsNullOrWhiteSpace(studentProfile.InstitutionalAccountPendingPasswordProtected))
        {
            return new InstitutionalAccountProvisioningResult
            {
                Status = (int)InstitutionalAccountProvisioningStatus.Failed,
                Message = "Brak zapisanego hasła tymczasowego do ponowienia synchronizacji."
            };
        }

        var request = new InstitutionalAccountProvisioningRequest
        {
            StudentProfileId = studentProfile.Id,
            InstitutionalEmail = studentProfile.InstitutionalEmail,
            TemporaryPassword = _passwordProtector.Unprotect(studentProfile.InstitutionalAccountPendingPasswordProtected),
            FirstName = studentProfile.FirstName,
            LastName = studentProfile.LastName,
            DisplayName = $"{studentProfile.FirstName} {studentProfile.LastName}".Trim()
        };

        return await ProvisionStudentAccountAsync(request, cancellationToken);
    }

    private async Task<InstitutionalAccountProvisioningResult> ProvisionViaMicrosoftGraphAsync(
        InstitutionalAccountProvisioningRequest request,
        CancellationToken cancellationToken)
    {
        var studentProfile = await _context.StudentProfiles
            .FirstOrDefaultAsync(
                profile => profile.Id == request.StudentProfileId && !profile.IsDeleted,
                cancellationToken);

        if (studentProfile is null)
        {
            return new InstitutionalAccountProvisioningResult
            {
                Status = (int)InstitutionalAccountProvisioningStatus.Failed,
                Message = "Nie znaleziono profilu studenta."
            };
        }

        studentProfile.InstitutionalAccountProvisioningStatus = InstitutionalAccountProvisioningStatus.InProgress;
        studentProfile.InstitutionalAccountPendingPasswordProtected =
            _passwordProtector.Protect(request.TemporaryPassword);
        studentProfile.InstitutionalAccountLastProvisioningError = null;
        await _context.SaveChangesAsync(cancellationToken);

        var graphResult = await _graphProvisioner.CreateUserAsync(request, cancellationToken);

        studentProfile = await _context.StudentProfiles
            .FirstAsync(profile => profile.Id == request.StudentProfileId && !profile.IsDeleted, cancellationToken);

        if (graphResult.WasProvisioned && !string.IsNullOrWhiteSpace(graphResult.AzureObjectId))
        {
            studentProfile.InstitutionalAccountProvisioningStatus = InstitutionalAccountProvisioningStatus.Provisioned;
            studentProfile.InstitutionalAccountAzureObjectId = graphResult.AzureObjectId;
            studentProfile.InstitutionalAccountProvisionedAtUtc = DateTime.UtcNow;
            studentProfile.InstitutionalAccountLastProvisioningError = null;
            studentProfile.InstitutionalAccountPendingPasswordProtected = null;

            await _context.SaveChangesAsync(cancellationToken);

            _logger.LogInformation(
                "Utworzono konto instytucjonalne w Azure AD. StudentProfileId={StudentProfileId}, ObjectId={ObjectId}",
                request.StudentProfileId,
                graphResult.AzureObjectId);

            return graphResult;
        }

        studentProfile.InstitutionalAccountProvisioningStatus = InstitutionalAccountProvisioningStatus.Failed;
        studentProfile.InstitutionalAccountLastProvisioningError = graphResult.Message;
        await _context.SaveChangesAsync(cancellationToken);

        return graphResult;
    }
}
