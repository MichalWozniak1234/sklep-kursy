using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Options;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Repositories;
using Sklep.Models.Options;
using Sklep.Services.Invoicing;
using Sklep.Services.Services;
using Xunit;

namespace Sklep.Tests;

public class InvoiceServiceTests
{
    [Fact]
    public void VatCalculator_FromGross_SplitsNetAndVat()
    {
        var amounts = VatCalculator.FromGross(1230m, 23m);

        Assert.Equal(1000m, amounts.Net);
        Assert.Equal(230m, amounts.Vat);
        Assert.Equal(1230m, amounts.Gross);
        Assert.Equal(amounts.Gross, amounts.Net + amounts.Vat);
    }

    [Fact]
    public async Task EnsureInvoiceForPaidOrder_IsIdempotent_AndBalancesVat()
    {
        await using var context = CreateContext();
        var order = SeedPaidOrder(context);
        var service = CreateService(context);

        var first = await service.EnsureInvoiceForPaidOrderAsync(order.Id);
        var second = await service.EnsureInvoiceForPaidOrderAsync(order.Id);

        Assert.NotNull(first);
        Assert.NotNull(second);
        Assert.Equal(first!.InvoiceNumber, second!.InvoiceNumber);
        Assert.Equal(1, await context.Invoices.CountAsync());
        Assert.Equal(first.GrossAmount, first.NetAmount + first.VatAmount);
        Assert.StartsWith("FV/", first.InvoiceNumber);
        Assert.Equal("Nie wysłano", first.KsefStatusLabel);
    }

    [Fact]
    public async Task GetPdfByOrderNumber_ReturnsFile_OnlyForOwner()
    {
        await using var context = CreateContext();
        var order = SeedPaidOrder(context);
        var service = CreateService(context);

        await service.EnsureInvoiceForPaidOrderAsync(order.Id);

        var ownerPdf = await service.GetPdfByOrderNumberAsync(order.OrderNumber, "user-1");
        var strangerPdf = await service.GetPdfByOrderNumberAsync(order.OrderNumber, "other-user");
        var unpaidPdf = await service.GetPdfByOrderNumberAsync("missing", "user-1");

        Assert.NotNull(ownerPdf);
        Assert.NotEmpty(ownerPdf!.Content);
        Assert.Equal("application/pdf", ownerPdf.ContentType);
        Assert.Contains("Faktura-", ownerPdf.FileName);
        Assert.Null(strangerPdf);
        Assert.Null(unpaidPdf);
    }

    [Fact]
    public async Task EnsureInvoiceForPaidOrder_SkipsUnpaidOrder()
    {
        await using var context = CreateContext();
        var order = SeedPaidOrder(context, OrderStatus.PendingPayment);
        var service = CreateService(context);

        var result = await service.EnsureInvoiceForPaidOrderAsync(order.Id);

        Assert.Null(result);
        Assert.Equal(0, await context.Invoices.CountAsync());
    }

    private static InvoiceService CreateService(SklepDbContext context)
    {
        var options = Options.Create(new InvoiceOptions
        {
            SellerName = "Sklep Kursy Sp. z o.o.",
            SellerNip = "1234567890",
            SellerAddress = "ul. Testowa 1, 00-001 Warszawa",
            SellerBankAccount = "12 3456 7890 1234 5678 9012 3456",
            DefaultVatRate = 23m
        });

        return new InvoiceService(new InvoiceRepository(context), options);
    }

    private static SklepDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(warnings => warnings.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

        return new SklepDbContext(options);
    }

    private static Order SeedPaidOrder(SklepDbContext context, OrderStatus status = OrderStatus.Paid)
    {
        var category = new Category { Name = "IT", IsVisibleOnPortal = true };
        var subject = new Subject
        {
            Code = "CSHARP",
            Title = "C#",
            Description = "Opis",
            Category = category
        };
        var semester = new Semester
        {
            Name = "Semestr letni 2026",
            StartDate = new DateTime(2026, 3, 1),
            EndDate = new DateTime(2026, 6, 30)
        };
        var course = new Course
        {
            Subject = subject,
            Semester = semester,
            Code = "K-001",
            IsActive = true,
            Status = CourseStatus.Published,
            Capacity = 10,
            Price = 1230m,
            StartDate = new DateTime(2026, 3, 1),
            EndDate = new DateTime(2026, 6, 30)
        };
        var user = new User
        {
            Id = "user-1",
            UserName = "buyer@example.com",
            Email = "buyer@example.com",
            NormalizedUserName = "BUYER@EXAMPLE.COM",
            NormalizedEmail = "BUYER@EXAMPLE.COM"
        };
        var buyer = new BuyerProfile
        {
            User = user,
            UserId = user.Id,
            FirstName = "Jan",
            LastName = "Kowalski",
            ContactEmail = "buyer@example.com",
            City = "Warszawa",
            Street = "Kwiatowa",
            HouseNumber = "1",
            PostalCode = "00-001",
            Country = "Polska"
        };
        var order = new Order
        {
            OrderNumber = "ORD-20260819-001",
            User = user,
            UserId = user.Id,
            BuyerProfile = buyer,
            Status = status,
            Currency = "PLN",
            SubtotalAmount = 1230m,
            DiscountAmount = 0m,
            TotalAmount = 1230m,
            OrderedAt = new DateTime(2026, 8, 19, 11, 0, 0, DateTimeKind.Utc),
            PaidAt = status == OrderStatus.Paid ? new DateTime(2026, 8, 19, 12, 0, 0, DateTimeKind.Utc) : null,
            OrderItems =
            [
                new OrderItem
                {
                    Course = course,
                    Quantity = 1,
                    UnitPrice = 1230m,
                    LineTotal = 1230m,
                    CourseCodeSnapshot = "K-001",
                    CourseTitleSnapshot = "C#",
                    SemesterNameSnapshot = "Semestr letni 2026"
                }
            ],
            Payments =
            [
                new Payment
                {
                    Provider = "stripe",
                    ProviderPaymentId = "cs_test_123",
                    TransactionReference = "ORD-20260819-001",
                    Amount = 1230m,
                    Currency = "PLN",
                    Status = status == OrderStatus.Paid ? PaymentStatus.Succeeded : PaymentStatus.Pending,
                    PaidAt = status == OrderStatus.Paid ? new DateTime(2026, 8, 19, 12, 0, 0, DateTimeKind.Utc) : null
                }
            ]
        };

        context.Categories.Add(category);
        context.Subjects.Add(subject);
        context.Semesters.Add(semester);
        context.Courses.Add(course);
        context.Users.Add(user);
        context.BuyerProfiles.Add(buyer);
        context.Orders.Add(order);
        context.SaveChanges();

        return order;
    }
}
