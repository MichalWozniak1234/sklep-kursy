using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Data.Data.Sklep.Identity;

namespace Sklep.Data.Data.Sklep;

public static class WorkerDemoSeedData
{
    public static async Task InitializeAsync(SklepDbContext context, UserManager<User> userManager)
    {
        await EnsureWorkerForDemoUserAsync(
            context,
            userManager,
            loginEmail: "kadry@sklep.local",
            firstName: "Anna",
            lastName: "Kadrowa",
            departmentCode: "ADMIN",
            jobPositionCode: "OFFICE",
            employeeNumber: "EMP-KADRY",
            contactPhone: "500100200");

        await context.SaveChangesAsync();
    }

    private static async Task EnsureWorkerForDemoUserAsync(
        SklepDbContext context,
        UserManager<User> userManager,
        string loginEmail,
        string firstName,
        string lastName,
        string departmentCode,
        string jobPositionCode,
        string employeeNumber,
        string contactPhone)
    {
        var normalizedEmail = loginEmail.Trim();
        var user = await userManager.FindByEmailAsync(normalizedEmail)
                   ?? await userManager.FindByNameAsync(normalizedEmail);

        if (user is null || user.IsDeleted)
        {
            return;
        }

        if (!await userManager.IsInRoleAsync(user, RoleNames.Employee))
        {
            var addEmployeeRoleResult = await userManager.AddToRoleAsync(user, RoleNames.Employee);
            if (!addEmployeeRoleResult.Succeeded)
            {
                var message = string.Join(" ", addEmployeeRoleResult.Errors.Select(error => error.Description));
                throw new InvalidOperationException(message);
            }
        }

        var departmentId = await context.Departments
            .AsNoTracking()
            .Where(item => item.Code == departmentCode && !item.IsDeleted)
            .Select(item => item.Id)
            .FirstOrDefaultAsync();

        var jobPositionId = await context.JobPositions
            .AsNoTracking()
            .Where(item => item.Code == jobPositionCode && !item.IsDeleted)
            .Select(item => item.Id)
            .FirstOrDefaultAsync();

        if (departmentId == 0 || jobPositionId == 0)
        {
            return;
        }

        var worker = await context.Workers
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item =>
                item.UserId == user.Id ||
                item.EmployeeNumber == employeeNumber ||
                item.ContactEmail == normalizedEmail);

        if (worker is null)
        {
            context.Workers.Add(new Worker
            {
                UserId = user.Id,
                InstitutionalEmail = normalizedEmail,
                FirstName = firstName,
                LastName = lastName,
                ContactEmail = normalizedEmail,
                ContactPhone = contactPhone,
                DepartmentId = departmentId,
                JobPositionId = jobPositionId,
                Status = WorkerStatus.Active,
                EmployeeNumber = employeeNumber,
                Notes = "Konto demonstracyjne modułu Kadry."
            });

            return;
        }

        if (worker.IsDeleted)
        {
            worker.IsDeleted = false;
        }

        worker.UserId = user.Id;
        worker.InstitutionalEmail = normalizedEmail;
        worker.FirstName = firstName;
        worker.LastName = lastName;
        worker.ContactEmail = normalizedEmail;
        worker.ContactPhone = contactPhone;
        worker.DepartmentId = departmentId;
        worker.JobPositionId = jobPositionId;
        worker.Status = WorkerStatus.Active;
        worker.EmployeeNumber = employeeNumber;
    }
}
