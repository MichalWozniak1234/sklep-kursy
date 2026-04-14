using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.OrderItems;
using Sklep.Models.Requests.OrderItems;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class OrderItemService : BaseService, IOrderItemService
    {
        public OrderItemService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<OrderItemDto>> GetAllOrderItems()
        {
            var items = await _context.OrderItems
                .AsNoTracking()
                .Where(item => !item.IsDeleted)
                .Include(item => item.Order)
                .Include(item => item.Enrollments.Where(enrollment => !enrollment.IsDeleted))
                .OrderByDescending(item => item.Id)
                .ToListAsync();

            return items.Select(MapOrderItemDto).ToList();
        }

        public async Task<OrderItemDto?> GetOrderItem(int id)
        {
            var item = await _context.OrderItems
                .AsNoTracking()
                .Where(item => !item.IsDeleted && item.Id == id)
                .Include(item => item.Order)
                .Include(item => item.Enrollments.Where(enrollment => !enrollment.IsDeleted))
                .FirstOrDefaultAsync();

            return item is null ? null : MapOrderItemDto(item);
        }

        public async Task CreateOrderItem(CreateOrderItemRequest request)
        {
            var order = await GetOrderOrThrow(request.OrderId);
            var course = await GetCourseOrThrow(request.CourseId);

            if (order.Payments.Any(payment => !payment.IsDeleted))
            {
                throw new InvalidOperationException("Nie można dodać pozycji do zamówienia, które posiada płatności.");
            }

            var lineTotal = course.Price * request.Quantity;

            var orderItem = new OrderItem
            {
                OrderId = order.Id,
                CourseId = course.Id,
                Quantity = request.Quantity,
                UnitPrice = course.Price,
                LineTotal = lineTotal,
                CourseCodeSnapshot = course.Code,
                CourseTitleSnapshot = course.Title,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            _context.OrderItems.Add(orderItem);

            order.SubtotalAmount += lineTotal;
            order.TotalAmount = order.SubtotalAmount - order.DiscountAmount;
            order.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task UpdateOrderItem(UpdateOrderItemRequest request)
        {
            var orderItem = await _context.OrderItems
                .Include(item => item.Enrollments)
                .FirstOrDefaultAsync(item => item.Id == request.Id && !item.IsDeleted);

            if (orderItem is null)
            {
                return;
            }

            if (orderItem.Enrollments.Any(enrollment => !enrollment.IsDeleted))
            {
                throw new InvalidOperationException("Nie można edytować pozycji zamówienia, która posiada zapisy.");
            }

            var currentOrder = await GetOrderOrThrow(orderItem.OrderId);
            var targetOrder = await GetOrderOrThrow(request.OrderId);
            var course = await GetCourseOrThrow(request.CourseId);

            if (currentOrder.Payments.Any(payment => !payment.IsDeleted) || targetOrder.Payments.Any(payment => !payment.IsDeleted))
            {
                throw new InvalidOperationException("Nie można edytować pozycji w zamówieniu, które posiada płatności.");
            }

            currentOrder.SubtotalAmount -= orderItem.LineTotal;
            currentOrder.TotalAmount = currentOrder.SubtotalAmount - currentOrder.DiscountAmount;
            currentOrder.EditDatetimeAt = DateTime.UtcNow;

            var newLineTotal = course.Price * request.Quantity;

            orderItem.OrderId = targetOrder.Id;
            orderItem.CourseId = course.Id;
            orderItem.Quantity = request.Quantity;
            orderItem.UnitPrice = course.Price;
            orderItem.LineTotal = newLineTotal;
            orderItem.CourseCodeSnapshot = course.Code;
            orderItem.CourseTitleSnapshot = course.Title;
            orderItem.EditDatetimeAt = DateTime.UtcNow;

            targetOrder.SubtotalAmount += newLineTotal;
            targetOrder.TotalAmount = targetOrder.SubtotalAmount - targetOrder.DiscountAmount;
            targetOrder.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteOrderItem(int id)
        {
            var orderItem = await _context.OrderItems
                .Include(item => item.Enrollments)
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (orderItem is null)
            {
                return;
            }

            if (orderItem.Enrollments.Any(enrollment => !enrollment.IsDeleted))
            {
                throw new InvalidOperationException("Nie można usunąć pozycji zamówienia, która posiada zapisy.");
            }

            var order = await GetOrderOrThrow(orderItem.OrderId);

            if (order.Payments.Any(payment => !payment.IsDeleted))
            {
                throw new InvalidOperationException("Nie można usunąć pozycji z zamówienia, które posiada płatności.");
            }

            orderItem.IsDeleted = true;
            orderItem.DeleteDatetimeAt = DateTime.UtcNow;

            order.SubtotalAmount -= orderItem.LineTotal;
            order.TotalAmount = order.SubtotalAmount - order.DiscountAmount;
            order.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        private async Task<Order> GetOrderOrThrow(int orderId)
        {
            var order = await _context.Orders
                .Include(item => item.Payments)
                .FirstOrDefaultAsync(item => item.Id == orderId && !item.IsDeleted);

            if (order is null)
            {
                throw new InvalidOperationException("Wybrane zamówienie nie istnieje.");
            }

            return order;
        }

        private async Task<Course> GetCourseOrThrow(int courseId)
        {
            var course = await _context.Courses
                .FirstOrDefaultAsync(item => item.Id == courseId && !item.IsDeleted);

            if (course is null)
            {
                throw new InvalidOperationException("Wybrany kurs nie istnieje.");
            }

            return course;
        }

        private static OrderItemDto MapOrderItemDto(OrderItem item)
        {
            return new OrderItemDto
            {
                Id = item.Id,
                OrderId = item.OrderId,
                OrderNumber = item.Order?.OrderNumber ?? string.Empty,
                CourseId = item.CourseId,
                CourseCode = item.CourseCodeSnapshot,
                CourseTitle = item.CourseTitleSnapshot,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
                LineTotal = item.LineTotal,
                EnrollmentCount = item.Enrollments.Count
            };
        }
    }
}
