using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.OrderItems;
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

        private static OrderItemDto MapOrderItemDto(Data.Data.Sklep.OrderItem item)
        {
            return new OrderItemDto
            {
                Id = item.Id,
                OrderId = item.OrderId,
                OrderNumber = item.Order?.OrderNumber ?? string.Empty,
                CourseEditionId = item.CourseEditionId,
                CourseCode = item.CourseCodeSnapshot,
                CourseTitle = item.CourseTitleSnapshot,
                SemesterName = item.SemesterNameSnapshot,
                MainLecturerFullName = item.MainLecturerSnapshot,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice,
                LineTotal = item.LineTotal,
                EnrollmentCount = item.Enrollments.Count
            };
        }
    }
}
