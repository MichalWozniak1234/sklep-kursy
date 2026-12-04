using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Services;
using Xunit;

namespace Sklep.Tests;

public class StudentBillingServiceTests
{
    private static DbContextOptions<SklepDbContext> CreateOptions() =>
        new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(warnings => warnings.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

    [Fact]
    public async Task GenerateDueCharges_CatchesUp_UsesDiscountSnapshot_AndIsIdempotent()
    {
        await using var context = new SklepDbContext(CreateOptions());
        var agreement = SeedAgreement(context, installmentCount: 3);
        context.StudyPlanTuitionRates.Add(new StudyPlanTuitionRate
        {
            StudyPlanId = agreement.StudyPlanId,
            MonthlyGrossAmount = 1000m,
            Currency = "PLN",
            ValidFrom = new DateOnly(2026, 1, 1)
        });
        context.TuitionDiscountRequests.Add(new TuitionDiscountRequest
        {
            StudentProfileId = agreement.StudentProfileId,
            StudentBillingAgreementId = agreement.Id,
            Category = TuitionDiscountCategory.StudentEmployee,
            Justification = "Student jest pracownikiem uczelni.",
            RequestedType = TuitionDiscountType.Percentage,
            RequestedValue = 10m,
            RequestedValidFrom = new DateOnly(2026, 2, 1),
            Status = TuitionDiscountRequestStatus.Approved,
            ApprovedType = TuitionDiscountType.Percentage,
            ApprovedValue = 10m,
            ApprovedValidFrom = new DateOnly(2026, 2, 1),
            DecidedAt = DateTime.UtcNow
        });
        await context.SaveChangesAsync();
        var service = new StudentBillingService(context);

        var first = await service.GenerateDueChargesAsync(new DateTime(2026, 3, 15, 12, 0, 0, DateTimeKind.Utc));
        var second = await service.GenerateDueChargesAsync(new DateTime(2026, 3, 15, 12, 0, 0, DateTimeKind.Utc));

        Assert.Equal(3, first);
        Assert.Equal(0, second);
        var charges = await context.StudentCharges.OrderBy(item => item.BillingMonth).ToListAsync();
        Assert.Equal([1000m, 900m, 900m], charges.Select(item => item.FinalAmount));
        Assert.All(charges, item => Assert.Equal(StudentChargeStatus.Overdue, item.Status));
    }

    [Fact]
    public async Task NewRate_DoesNotRecalculateAlreadyGeneratedCharge()
    {
        await using var context = new SklepDbContext(CreateOptions());
        var agreement = SeedAgreement(context, installmentCount: 2);
        context.StudyPlanTuitionRates.Add(new StudyPlanTuitionRate
        {
            StudyPlanId = agreement.StudyPlanId,
            MonthlyGrossAmount = 1000m,
            Currency = "PLN",
            ValidFrom = new DateOnly(2026, 1, 1)
        });
        await context.SaveChangesAsync();
        var service = new StudentBillingService(context);
        await service.GenerateDueChargesAsync(new DateTime(2026, 1, 15, 12, 0, 0, DateTimeKind.Utc));

        await service.AddTuitionRateAsync(agreement.StudyPlanId, new()
        {
            MonthlyGrossAmount = 1200m,
            Currency = "PLN",
            ValidFrom = new DateOnly(2026, 2, 1),
            ChangeReason = "Nowa stawka"
        });
        await service.GenerateDueChargesAsync(new DateTime(2026, 2, 15, 12, 0, 0, DateTimeKind.Utc));

        var charges = await context.StudentCharges.OrderBy(item => item.BillingMonth).ToListAsync();
        Assert.Equal(1000m, charges[0].FinalAmount);
        Assert.Equal(1200m, charges[1].FinalAmount);
    }

    [Fact]
    public async Task ProcessStripePayment_IsIdempotent_AndClearsBalance()
    {
        await using var context = new SklepDbContext(CreateOptions());
        var agreement = SeedAgreement(context, installmentCount: 1);
        context.StudentCharges.Add(new StudentCharge
        {
            StudentBillingAgreementId = agreement.Id,
            StudentProfileId = agreement.StudentProfileId,
            BillingYear = 2026,
            BillingMonth = 1,
            InstallmentNumber = 1,
            DueDate = new DateOnly(2026, 1, 10),
            BaseAmount = 800m,
            FinalAmount = 800m,
            Currency = "PLN",
            Status = StudentChargeStatus.Overdue
        });
        await context.SaveChangesAsync();
        var service = new StudentBillingService(context);
        var chargeId = await context.StudentCharges.Select(item => item.Id).SingleAsync();

        var first = await service.ProcessStripePaymentAsync(chargeId, "cs_1", "pi_1", DateTime.UtcNow);
        var second = await service.ProcessStripePaymentAsync(chargeId, "cs_1", "pi_1", DateTime.UtcNow);
        var overview = await service.GetMyBillingAsync("student-user");

        Assert.Equal(first, second);
        Assert.Equal(1, await context.Payments.CountAsync());
        Assert.Equal(0m, overview!.AmountDue);
        Assert.Equal(0m, overview.OverdueAmount);
        Assert.Equal(800m, overview.TotalPaid);
    }

    [Fact]
    public async Task InvoiceOwnership_NeverAllowsAnotherStudent()
    {
        await using var context = new SklepDbContext(CreateOptions());
        var agreement = SeedAgreement(context, installmentCount: 1);
        var charge = new StudentCharge
        {
            StudentBillingAgreementId = agreement.Id,
            StudentProfileId = agreement.StudentProfileId,
            BillingYear = 2026,
            BillingMonth = 1,
            InstallmentNumber = 1,
            DueDate = new DateOnly(2026, 1, 10),
            BaseAmount = 500m,
            FinalAmount = 500m,
            Status = StudentChargeStatus.Paid,
            Invoice = new Invoice
            {
                InvoiceNumber = "FV/2026/0001",
                IssueYear = 2026,
                SequenceNumber = 1,
                SellerName = "Uczelnia",
                BuyerName = "Jan Kowalski",
                NetAmount = 406.50m,
                VatAmount = 93.50m,
                GrossAmount = 500m
            }
        };
        context.StudentCharges.Add(charge);
        context.StudentProfiles.Add(new StudentProfile
        {
            UserId = "another-student",
            StudentNumber = "S002",
            FirstName = "Anna",
            LastName = "Nowak"
        });
        await context.SaveChangesAsync();
        var service = new StudentBillingService(context);

        Assert.Equal(
            charge.Invoice!.Id,
            await service.GetOwnedInvoiceIdAsync(charge.Invoice.Id, "student-user"));
        Assert.Null(await service.GetOwnedInvoiceIdAsync(charge.Invoice.Id, "another-student"));
    }

    private static StudentBillingAgreement SeedAgreement(SklepDbContext context, int installmentCount)
    {
        var plan = new StudyPlan { Name = "Informatyka", Code = "INF", SemesterCount = 6 };
        var student = new StudentProfile
        {
            UserId = "student-user",
            StudentNumber = "S001",
            FirstName = "Jan",
            LastName = "Kowalski",
            ContactEmail = "student@example.com"
        };
        var agreement = new StudentBillingAgreement
        {
            StudentProfile = student,
            StudyPlan = plan,
            InstallmentCount = installmentCount,
            FirstBillingMonth = new DateOnly(2026, 1, 1),
            DueDayOfMonth = 10,
            Status = BillingAgreementStatus.Active,
            PayerName = "Jan Kowalski",
            PayerEmail = "student@example.com"
        };
        context.StudentBillingAgreements.Add(agreement);
        context.SaveChanges();
        return agreement;
    }
}
