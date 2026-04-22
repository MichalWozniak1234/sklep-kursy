using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Orders;
using Sklep.Models.Requests.Orders;

namespace Sklep.Infrastructure.Repositories;

public class OrderRepository : BaseRepository, IOrderRepository
{
    public OrderRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<OrderDto>> GetAllAsync()
    {
        var orders = await Context.Orders
            .AsNoTracking()
            .Include(order => order.User)
            .Include(order => order.BuyerProfile)
            .Include(order => order.OrderItems.Where(item => !item.IsDeleted))
            .Include(order => order.Payments.Where(payment => !payment.IsDeleted))
            .OrderByDescending(order => order.OrderedAt)
            .ToListAsync();

        return orders.Select(MapOrderDto).ToList();
    }

    public async Task<OrderDto?> GetByIdAsync(int id)
    {
        var order = await Context.Orders
            .AsNoTracking()
            .Where(order => order.Id == id)
            .Include(order => order.User)
            .Include(order => order.BuyerProfile)
            .Include(order => order.OrderItems.Where(item => !item.IsDeleted))
            .Include(order => order.Payments.Where(payment => !payment.IsDeleted))
            .FirstOrDefaultAsync();

        return order is null ? null : MapOrderDto(order);
    }

    public async Task CreateAsync(CreateOrderRequest request)
    {
        var buyer = await GetBuyerOrThrow(request.BuyerProfileId);
        var preparedItems = await BuildOrderItems(request.Items);

        var subtotalAmount = preparedItems.Sum(item => item.LineTotal);
        var totalAmount = subtotalAmount - request.DiscountAmount;

        if (totalAmount < 0m)
        {
            throw new InvalidOperationException(
                "Rabat nie moĹĽe byÄ‡ wiÄ™kszy niĹĽ suma pozycji zamĂłwienia.");
        }

        var order = new Order
        {
            OrderNumber = await GenerateOrderNumber(),
            UserId = buyer.UserId,
            BuyerProfileId = buyer.Id,
            Status = (OrderStatus)request.Status,
            Currency = request.Currency.Trim().ToUpperInvariant(),
            SubtotalAmount = subtotalAmount,
            DiscountAmount = request.DiscountAmount,
            TotalAmount = totalAmount,
            OrderedAt = request.OrderedAt,
            PaidAt = request.PaidAt,
            OrderItems = preparedItems
        };

        Context.Orders.Add(order);
        await Context.SaveChangesAsync();
    }

    public async Task UpdateAsync(UpdateOrderRequest request)
    {
        var order = await Context.Orders
            .Include(item => item.OrderItems)
            .Include(item => item.Payments)
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (order is null)
        {
            return;
        }

        if (order.Payments.Any(payment => !payment.IsDeleted))
        {
            throw new InvalidOperationException(
                "Nie moĹĽna edytowaÄ‡ danych zamĂłwienia, ktĂłre posiada pĹ‚atnoĹ›ci. ZmieĹ„ tylko status.");
        }

        var buyer = await GetBuyerOrThrow(request.BuyerProfileId);
        var preparedItems = await BuildOrderItems(request.Items);

        var subtotalAmount = preparedItems.Sum(item => item.LineTotal);
        var totalAmount = subtotalAmount - request.DiscountAmount;

        if (totalAmount < 0m)
        {
            throw new InvalidOperationException(
                "Rabat nie moĹĽe byÄ‡ wiÄ™kszy niĹĽ suma pozycji zamĂłwienia.");
        }

        foreach (var item in order.OrderItems.Where(item => !item.IsDeleted))
        {
            item.IsDeleted = true;
        }

        order.UserId = buyer.UserId;
        order.BuyerProfileId = buyer.Id;
        order.Status = (OrderStatus)request.Status;
        order.Currency = request.Currency.Trim().ToUpperInvariant();
        order.SubtotalAmount = subtotalAmount;
        order.DiscountAmount = request.DiscountAmount;
        order.TotalAmount = totalAmount;
        order.OrderedAt = request.OrderedAt;
        order.PaidAt = request.PaidAt;

        foreach (var item in preparedItems)
        {
            order.OrderItems.Add(item);
        }

        await Context.SaveChangesAsync();
    }

    public async Task UpdateStatusAsync(UpdateOrderStatusRequest request)
    {
        var order = await Context.Orders
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (order is null)
        {
            return;
        }

        order.Status = (OrderStatus)request.Status;
        order.PaidAt = request.PaidAt;

        await Context.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var order = await Context.Orders
            .Include(item => item.OrderItems)
                .ThenInclude(orderItem => orderItem.Enrollments)
            .Include(item => item.Payments)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (order is null)
        {
            return;
        }

        if (order.Payments.Any(payment => !payment.IsDeleted))
        {
            throw new InvalidOperationException("Nie moĹĽna usunÄ…Ä‡ zamĂłwienia, ktĂłre posiada pĹ‚atnoĹ›ci.");
        }

        if (order.OrderItems.Any(item => item.Enrollments.Any(enrollment => !enrollment.IsDeleted)))
        {
            throw new InvalidOperationException("Nie moĹĽna usunÄ…Ä‡ zamĂłwienia, ktĂłre posiada aktywne zapisy.");
        }

        order.IsDeleted = true;

        foreach (var item in order.OrderItems.Where(item => !item.IsDeleted))
        {
            item.IsDeleted = true;
        }

        await Context.SaveChangesAsync();
    }

    private async Task<BuyerProfile> GetBuyerOrThrow(int buyerProfileId)
    {
        var buyer = await Context.BuyerProfiles
            .Include(item => item.User)
            .FirstOrDefaultAsync(item => item.Id == buyerProfileId && !item.IsDeleted);

        if (buyer is null || buyer.User is null || buyer.User.IsDeleted)
        {
            throw new InvalidOperationException("Wybrany kupujÄ…cy nie istnieje.");
        }

        return buyer;
    }

    private async Task<List<OrderItem>> BuildOrderItems(IList<OrderItemRequest> requests)
    {
        var courseIds = requests.Select(item => item.CourseId).Distinct().ToList();
        var courses = await Context.Courses
            .Include(course => course.Subject)
            .Include(course => course.Semester)
            .Include(course => course.Deliveries.Where(item => !item.IsDeleted))
                .ThenInclude(delivery => delivery.Lecturer)
            .Where(course => courseIds.Contains(course.Id) && !course.IsDeleted)
            .ToDictionaryAsync(course => course.Id);

        var items = new List<OrderItem>();

        foreach (var request in requests)
        {
            if (!courses.TryGetValue(request.CourseId, out var course) ||
                course.Subject is null ||
                course.Subject.IsDeleted ||
                course.Semester is null ||
                course.Semester.IsDeleted)
            {
                throw new InvalidOperationException(
                    "Jedna z wybranych pozycji odnosi siÄ™ do nieistniejÄ…cego kursu.");
            }

            if (!course.IsActive ||
                course.Status == CourseStatus.Cancelled ||
                course.Status == CourseStatus.Archived)
            {
                throw new InvalidOperationException(
                    "Jedna z wybranych pozycji odnosi siÄ™ do nieaktywnego kursu.");
            }

            var lineTotal = course.Price * request.Quantity;

            items.Add(new OrderItem
            {
                CourseId = course.Id,
                Quantity = request.Quantity,
                UnitPrice = course.Price,
                LineTotal = lineTotal,
                CourseCodeSnapshot = course.Subject.Code,
                CourseTitleSnapshot = course.Subject.Title,
                SemesterNameSnapshot = course.Semester.Name,
                LecturerSnapshot = BuildLecturerSnapshot(course),
                DeliveryModeSnapshot = course.DefaultDeliveryMode,
                StartDateSnapshot = course.StartDate,
                EndDateSnapshot = course.EndDate
            });
        }

        return items;
    }

    private async Task<string> GenerateOrderNumber()
    {
        var year = DateTime.UtcNow.Year;
        var prefix = $"ORD-{year}-";
        var lastOrderNumber = await Context.Orders
            .IgnoreQueryFilters()
            .Where(order => order.OrderNumber.StartsWith(prefix))
            .OrderByDescending(order => order.OrderNumber)
            .Select(order => order.OrderNumber)
            .FirstOrDefaultAsync();

        var nextNumber = 1;

        if (!string.IsNullOrWhiteSpace(lastOrderNumber))
        {
            var suffix = lastOrderNumber[prefix.Length..];
            if (int.TryParse(suffix, out var parsed))
            {
                nextNumber = parsed + 1;
            }
        }

        return $"{prefix}{nextNumber:D4}";
    }

    private static OrderDto MapOrderDto(Order order)
    {
        return new OrderDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            UserId = order.UserId,
            BuyerProfileId = order.BuyerProfileId,
            BuyerFullName = BuildBuyerFullName(order.BuyerProfile),
            BuyerEmail = order.User?.Email ?? order.BuyerProfile?.ContactEmail ?? string.Empty,
            Status = (int)order.Status,
            StatusLabel = GetOrderStatusLabel(order.Status),
            Currency = order.Currency,
            SubtotalAmount = order.SubtotalAmount,
            DiscountAmount = order.DiscountAmount,
            TotalAmount = order.TotalAmount,
            OrderedAt = order.OrderedAt,
            PaidAt = order.PaidAt,
            PaymentCount = order.Payments.Count,
            Items = order.OrderItems
                .OrderBy(item => item.Id)
                .Select(item => new OrderItemDto
                {
                    Id = item.Id,
                    CourseId = item.CourseId,
                    CourseCode = item.CourseCodeSnapshot,
                    CourseTitle = item.CourseTitleSnapshot,
                    SemesterName = item.SemesterNameSnapshot,
                    LecturerFullName = item.LecturerSnapshot,
                    Quantity = item.Quantity,
                    UnitPrice = item.UnitPrice,
                    LineTotal = item.LineTotal
                })
                .ToList()
        };
    }

    private static string BuildBuyerFullName(BuyerProfile? buyer)
    {
        if (buyer is null)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[] { buyer.FirstName, buyer.MiddleName, buyer.LastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }

    private static string BuildLecturerSnapshot(Course course)
    {
        var lecturer = course.Deliveries
            .Where(item => item.Lecturer != null && !item.Lecturer.IsDeleted)
            .OrderBy(item => item.SortOrder)
            .Select(item => item.Lecturer)
            .FirstOrDefault();

        if (lecturer is null)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[] { lecturer.TitlePrefix, lecturer.FirstName, lecturer.LastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));
    }

    private static string GetOrderStatusLabel(OrderStatus status)
    {
        return status switch
        {
            OrderStatus.Draft => "Szkic",
            OrderStatus.PendingPayment => "Oczekuje na pĹ‚atnoĹ›Ä‡",
            OrderStatus.Paid => "OpĹ‚acone",
            OrderStatus.Cancelled => "Anulowane",
            OrderStatus.Refunded => "ZwrĂłcone",
            OrderStatus.Completed => "ZakoĹ„czone",
            _ => "Nieznany"
        };
    }
}
