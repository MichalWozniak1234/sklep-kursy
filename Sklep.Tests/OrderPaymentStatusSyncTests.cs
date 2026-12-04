using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Repositories;
using Sklep.Models.Requests.Orders;
using Sklep.Interfaces.Services;
using Xunit;

namespace Sklep.Tests;

public class OrderPaymentStatusSyncTests
{
    private static DbContextOptions<SklepDbContext> CreateOptions() =>
        new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(w => w.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

    [Fact]
    public async Task UpdateOrderStatusAsync_MarksLatestPaymentAsSucceeded()
    {
        var options = CreateOptions();
        await using var context = new SklepDbContext(options);
        var repository = new OrderRepository(context, new NoOpCourseGroupAssignmentService(), new NoOpOrderFulfillmentService());

        var order = SeedPaidOrderGraph(context, paymentStatus: PaymentStatus.Pending);
        var paidAt = new DateTime(2026, 7, 15, 12, 30, 0, DateTimeKind.Utc);

        var result = await repository.UpdateOrderStatusAsync(new UpdateOrderStatusRequest
        {
            Id = order.Id,
            Status = (int)OrderStatus.Paid,
            PaidAt = paidAt
        });

        Assert.NotNull(result);
        Assert.Equal((int)PaymentStatus.Succeeded, result!.PaymentStatus);

        var payment = await context.Payments.SingleAsync();
        Assert.Equal(PaymentStatus.Succeeded, payment.Status);
        Assert.Equal(paidAt, payment.PaidAt);
    }

    [Fact]
    public async Task MarkLatestPaymentAsSucceededAsync_UpdatesPendingPaymentForAlreadyPaidOrder()
    {
        var options = CreateOptions();
        await using var context = new SklepDbContext(options);
        var repository = new OrderRepository(context, new NoOpCourseGroupAssignmentService(), new NoOpOrderFulfillmentService());

        var order = SeedPaidOrderGraph(context, paymentStatus: PaymentStatus.Pending);
        var paidAt = new DateTime(2026, 7, 15, 13, 0, 0, DateTimeKind.Utc);

        var updated = await repository.MarkLatestPaymentAsSucceededAsync(order.Id, paidAt);

        Assert.True(updated);

        var payment = await context.Payments.SingleAsync();
        Assert.Equal(PaymentStatus.Succeeded, payment.Status);
        Assert.Equal(paidAt, payment.PaidAt);
    }

    private static Order SeedPaidOrderGraph(SklepDbContext context, PaymentStatus paymentStatus)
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
            Price = 1200m,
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
            ContactEmail = "buyer@example.com"
        };
        var order = new Order
        {
            OrderNumber = "ORD-20260715-001",
            User = user,
            UserId = user.Id,
            BuyerProfile = buyer,
            BuyerProfileId = buyer.Id,
            Status = OrderStatus.PendingPayment,
            Currency = "PLN",
            SubtotalAmount = 1200m,
            DiscountAmount = 0m,
            TotalAmount = 1200m,
            OrderedAt = new DateTime(2026, 7, 15, 11, 0, 0, DateTimeKind.Utc),
            OrderItems =
            [
                new OrderItem
                {
                    Course = course,
                    CourseId = course.Id,
                    Quantity = 1,
                    UnitPrice = 1200m,
                    LineTotal = 1200m,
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
                    TransactionReference = "ORD-20260715-001",
                    Amount = 1200m,
                    Currency = "PLN",
                    Status = paymentStatus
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

    private sealed class NoOpCourseGroupAssignmentService : ICourseGroupAssignmentService
    {
        public Task AssignEnrollmentToCourseGroupAsync(int enrollmentId) => Task.CompletedTask;
        public Task AssignEnrollmentsForCourseAsync(int courseId) => Task.CompletedTask;
    }

    private sealed class NoOpOrderFulfillmentService : IOrderFulfillmentService
    {
        public Task OnOrderPaidAsync(int orderId) => Task.CompletedTask;
    }
}
