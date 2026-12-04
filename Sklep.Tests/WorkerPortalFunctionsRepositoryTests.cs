using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Repositories;
using Xunit;

namespace Sklep.Tests;

public class WorkerPortalFunctionsRepositoryTests
{
    [Fact]
    public async Task UpdateWorkerPortalFunctions_ReplacesAssignments()
    {
        var options = new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(w => w.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

        await using var context = new SklepDbContext(options);

        var department = new Department { Name = "HR", Code = "HR" };
        var jobPosition = new JobPosition { Name = "Biuro", Code = "OFFICE" };
        var marketing = new PortalFunction { Name = "Marketing", Code = PortalFunctionCodes.Marketing };
        var cameraman = new PortalFunction { Name = "Kamerzysta", Code = PortalFunctionCodes.Cameraman };
        var worker = new Worker
        {
            FirstName = "Arkadiusz",
            LastName = "Rejentowicz",
            ContactEmail = "arejentowicz@uczelnia.edu.pl",
            ContactPhone = "+48123456789",
            Department = department,
            JobPosition = jobPosition,
            EmployeeNumber = "EMP-001"
        };

        context.Departments.Add(department);
        context.JobPositions.Add(jobPosition);
        context.PortalFunctions.AddRange(marketing, cameraman);
        context.Workers.Add(worker);
        await context.SaveChangesAsync();

        var repository = new WorkerRepository(context);

        var updated = await repository.UpdateWorkerPortalFunctionsAsync(worker.Id, [marketing.Id]);
        Assert.NotNull(updated);
        Assert.Single(updated!.PortalFunctionIds);
        Assert.Equal(marketing.Id, updated.PortalFunctionIds[0]);

        updated = await repository.UpdateWorkerPortalFunctionsAsync(worker.Id, [cameraman.Id]);
        Assert.NotNull(updated);
        Assert.Single(updated!.PortalFunctionIds);
        Assert.Equal(cameraman.Id, updated.PortalFunctionIds[0]);
    }
}
