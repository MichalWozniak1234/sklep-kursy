using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.OrderItems;

namespace Sklep.Infrastructure.Repositories;

public class OrderItemRepository : BaseRepository, IOrderItemRepository
{
    public OrderItemRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<OrderItemDto>> GetAllAsync()
    {
        var items = await Context.OrderItems
            .AsNoTracking()
            .Include(item => item.Order)
            .Include(item => item.Enrollments.Where(enrollment => !enrollment.IsDeleted))
            .OrderByDescending(item => item.Id)
            .ToListAsync();

        return items.Select(MapOrderItemDto).ToList();
    }

    public async Task<OrderItemDto?> GetByIdAsync(int id)
    {
        var item = await Context.OrderItems
            .AsNoTracking()
            .Where(item => item.Id == id)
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
            CourseId = item.CourseId,
            CourseCode = item.CourseCodeSnapshot,
            CourseTitle = item.CourseTitleSnapshot,
            SemesterName = item.SemesterNameSnapshot,
            LecturerFullName = item.LecturerSnapshot,
            Quantity = item.Quantity,
            UnitPrice = item.UnitPrice,
            LineTotal = item.LineTotal,
            EnrollmentCount = item.Enrollments.Count
        };
    }
}
