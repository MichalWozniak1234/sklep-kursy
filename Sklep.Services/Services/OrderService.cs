using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Orders;
using Sklep.Models.Requests.Orders;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class OrderService : BaseService, IOrderService
    {
        public OrderService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<OrderDto>> GetAllOrders()
        {
            var orders = await _context.Orders
                .AsNoTracking()
                .Where(order => !order.IsDeleted)
                .Include(order => order.User)
                .Include(order => order.BuyerProfile)
                .Include(order => order.OrderItems.Where(item => !item.IsDeleted))
                .Include(order => order.Payments.Where(payment => !payment.IsDeleted))
                .OrderByDescending(order => order.OrderedAt)
                .ToListAsync();

            return orders.Select(MapOrderDto).ToList();
        }

        public async Task<OrderDto?> GetOrder(int id)
        {
            var order = await _context.Orders
                .AsNoTracking()
                .Where(order => !order.IsDeleted && order.Id == id)
                .Include(order => order.User)
                .Include(order => order.BuyerProfile)
                .Include(order => order.OrderItems.Where(item => !item.IsDeleted))
                .Include(order => order.Payments.Where(payment => !payment.IsDeleted))
                .FirstOrDefaultAsync();

            return order is null ? null : MapOrderDto(order);
        }

        public async Task CreateOrder(CreateOrderRequest request)
        {
            var buyer = await GetBuyerOrThrow(request.BuyerProfileId);
            var preparedItems = await BuildOrderItems(request.Items);

            var subtotalAmount = preparedItems.Sum(item => item.LineTotal);
            var totalAmount = subtotalAmount - request.DiscountAmount;

            if (totalAmount < 0m)
            {
                throw new InvalidOperationException(
                    "Rabat nie moze byc wiekszy niz suma pozycji zamowienia.");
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
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false,
                OrderItems = preparedItems
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateOrder(UpdateOrderRequest request)
        {
            var order = await _context.Orders
                .Include(item => item.OrderItems)
                .Include(item => item.Payments)
                .FirstOrDefaultAsync(item => item.Id == request.Id && !item.IsDeleted);

            if (order is null)
            {
                return;
            }

            if (order.Payments.Any(payment => !payment.IsDeleted))
            {
                throw new InvalidOperationException(
                    "Nie mozna edytowac danych zamowienia, ktore posiada platnosci. Zmien tylko status.");
            }

            var buyer = await GetBuyerOrThrow(request.BuyerProfileId);
            var preparedItems = await BuildOrderItems(request.Items);

            var subtotalAmount = preparedItems.Sum(item => item.LineTotal);
            var totalAmount = subtotalAmount - request.DiscountAmount;

            if (totalAmount < 0m)
            {
                throw new InvalidOperationException(
                    "Rabat nie moze byc wiekszy niz suma pozycji zamowienia.");
            }

            foreach (var item in order.OrderItems.Where(item => !item.IsDeleted))
            {
                item.IsDeleted = true;
                item.DeleteDatetimeAt = DateTime.UtcNow;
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
            order.EditDatetimeAt = DateTime.UtcNow;

            foreach (var item in preparedItems)
            {
                order.OrderItems.Add(item);
            }

            await _context.SaveChangesAsync();
        }

        public async Task UpdateOrderStatus(UpdateOrderStatusRequest request)
        {
            var order = await _context.Orders
                .FirstOrDefaultAsync(item => item.Id == request.Id && !item.IsDeleted);

            if (order is null)
            {
                return;
            }

            order.Status = (OrderStatus)request.Status;
            order.PaidAt = request.PaidAt;
            order.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteOrder(int id)
        {
            var order = await _context.Orders
                .Include(item => item.OrderItems)
                    .ThenInclude(orderItem => orderItem.Enrollments)
                .Include(item => item.Payments)
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (order is null)
            {
                return;
            }

            if (order.Payments.Any(payment => !payment.IsDeleted))
            {
                throw new InvalidOperationException("Nie mozna usunac zamowienia, ktore posiada platnosci.");
            }

            if (order.OrderItems.Any(item => item.Enrollments.Any(enrollment => !enrollment.IsDeleted)))
            {
                throw new InvalidOperationException("Nie mozna usunac zamowienia, ktore posiada aktywne zapisy.");
            }

            var utcNow = DateTime.UtcNow;
            order.IsDeleted = true;
            order.DeleteDatetimeAt = utcNow;

            foreach (var item in order.OrderItems.Where(item => !item.IsDeleted))
            {
                item.IsDeleted = true;
                item.DeleteDatetimeAt = utcNow;
            }

            await _context.SaveChangesAsync();
        }

        private async Task<BuyerProfile> GetBuyerOrThrow(int buyerProfileId)
        {
            var buyer = await _context.BuyerProfiles
                .Include(item => item.User)
                .FirstOrDefaultAsync(item => item.Id == buyerProfileId && !item.IsDeleted);

            if (buyer is null || buyer.User is null || buyer.User.IsDeleted)
            {
                throw new InvalidOperationException("Wybrany kupujacy nie istnieje.");
            }

            return buyer;
        }

        private async Task<List<OrderItem>> BuildOrderItems(IList<OrderItemRequest> requests)
        {
            var courseEditionIds = requests.Select(item => item.CourseEditionId).Distinct().ToList();
            var courseEditions = await _context.CourseEditions
                .Include(courseEdition => courseEdition.Course)
                .Include(courseEdition => courseEdition.Semester)
                .Include(courseEdition => courseEdition.LecturerAssignments.Where(item => !item.IsDeleted))
                    .ThenInclude(assignment => assignment.Lecturer)
                .Where(courseEdition => courseEditionIds.Contains(courseEdition.Id) && !courseEdition.IsDeleted)
                .ToDictionaryAsync(courseEdition => courseEdition.Id);

            var items = new List<OrderItem>();

            foreach (var request in requests)
            {
                if (!courseEditions.TryGetValue(request.CourseEditionId, out var courseEdition) ||
                    courseEdition.Course is null ||
                    courseEdition.Course.IsDeleted ||
                    courseEdition.Semester is null ||
                    courseEdition.Semester.IsDeleted)
                {
                    throw new InvalidOperationException(
                        "Jedna z wybranych pozycji odnosi sie do nieistniejacego wydania kursu.");
                }

                if (!courseEdition.IsActive ||
                    courseEdition.Status == CourseEditionStatus.Cancelled ||
                    courseEdition.Status == CourseEditionStatus.Archived)
                {
                    throw new InvalidOperationException(
                        "Jedna z wybranych pozycji odnosi sie do nieaktywnego wydania kursu.");
                }

                var lineTotal = courseEdition.Price * request.Quantity;

                items.Add(new OrderItem
                {
                    CourseEditionId = courseEdition.Id,
                    Quantity = request.Quantity,
                    UnitPrice = courseEdition.Price,
                    LineTotal = lineTotal,
                    CourseCodeSnapshot = courseEdition.Course.Code,
                    CourseTitleSnapshot = courseEdition.Course.Title,
                    SemesterNameSnapshot = courseEdition.Semester.Name,
                    MainLecturerSnapshot = BuildMainLecturerSnapshot(courseEdition),
                    DeliveryModeSnapshot = courseEdition.DefaultDeliveryMode,
                    StartDateSnapshot = courseEdition.StartDate,
                    EndDateSnapshot = courseEdition.EndDate,
                    CreateDatetimeAt = DateTime.UtcNow,
                    IsDeleted = false
                });
            }

            return items;
        }

        private async Task<string> GenerateOrderNumber()
        {
            var year = DateTime.UtcNow.Year;
            var prefix = $"ORD-{year}-";
            var lastOrderNumber = await _context.Orders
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
                        CourseEditionId = item.CourseEditionId,
                        CourseCode = item.CourseCodeSnapshot,
                        CourseTitle = item.CourseTitleSnapshot,
                        SemesterName = item.SemesterNameSnapshot,
                        MainLecturerFullName = item.MainLecturerSnapshot,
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

        private static string BuildMainLecturerSnapshot(CourseEdition courseEdition)
        {
            var mainLecturer = courseEdition.LecturerAssignments
                .Where(item => item.Lecturer != null && !item.Lecturer.IsDeleted)
                .OrderBy(item => item.RoleType == LecturerRoleType.MainLecturer ? 0 : 1)
                .Select(item => item.Lecturer)
                .FirstOrDefault();

            if (mainLecturer is null)
            {
                return string.Empty;
            }

            return string.Join(
                " ",
                new[] { mainLecturer.TitlePrefix, mainLecturer.FirstName, mainLecturer.LastName }
                    .Where(value => !string.IsNullOrWhiteSpace(value))
                    .Select(value => value!.Trim()));
        }

        private static string GetOrderStatusLabel(OrderStatus status)
        {
            return status switch
            {
                OrderStatus.Draft => "Szkic",
                OrderStatus.PendingPayment => "Oczekuje na platnosc",
                OrderStatus.Paid => "Oplacone",
                OrderStatus.Cancelled => "Anulowane",
                OrderStatus.Refunded => "Zwrocone",
                OrderStatus.Completed => "Zakonczone",
                _ => "Nieznany"
            };
        }
    }
}
