using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.OrderItems;
using Sklep.Models.Paging;
using Sklep.Models.Requests.OrderItems;

namespace Sklep.Infrastructure.Repositories;

public class OrderItemRepository : BaseRepository, IOrderItemRepository
{
    public OrderItemRepository(SklepDbContext context) : base(context) { }

    public async Task<PagedResult<OrderItemDto>> GetAllAsync(OrderItemListQuery query)
    {
        query.Normalize();

        var filtered = ApplyOrderItemListFilters(Context.OrderItems.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var items = await ProjectOrderItemDtos(ApplyOrderItemListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize))
            .ToListAsync();

        return PagedResult<OrderItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    public async Task<OrderItemDto?> GetByIdAsync(int id)
    {
        return await ProjectOrderItemDtos(Context.OrderItems.AsNoTracking().Where(item => item.Id == id))
            .FirstOrDefaultAsync();
    }

    private static IQueryable<OrderItem> ApplyOrderItemListFilters(
        IQueryable<OrderItem> items,
        OrderItemListQuery query)
    {
        if (query.CourseId is int courseId && courseId > 0)
        {
            items = items.Where(item => item.CourseId == courseId);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return items;
        }

        return items.Where(item =>
            (item.Order != null && item.Order.OrderNumber.StartsWith(search)) ||
            item.CourseCodeSnapshot.StartsWith(search) ||
            item.CourseTitleSnapshot.StartsWith(search));
    }

    private static IQueryable<OrderItem> ApplyOrderItemListSort(
        IQueryable<OrderItem> items,
        OrderItemListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "ordernumber" => descending
                ? items.OrderByDescending(item => item.Order == null ? string.Empty : item.Order.OrderNumber)
                : items.OrderBy(item => item.Order == null ? string.Empty : item.Order.OrderNumber),
            "coursecode" => descending
                ? items.OrderByDescending(item => item.CourseCodeSnapshot)
                : items.OrderBy(item => item.CourseCodeSnapshot),
            "coursetitle" => descending
                ? items.OrderByDescending(item => item.CourseTitleSnapshot)
                : items.OrderBy(item => item.CourseTitleSnapshot),
            "quantity" => descending
                ? items.OrderByDescending(item => item.Quantity)
                : items.OrderBy(item => item.Quantity),
            "linetotal" => descending
                ? items.OrderByDescending(item => item.LineTotal)
                : items.OrderBy(item => item.LineTotal),
            _ => descending
                ? items.OrderByDescending(item => item.Id)
                : items.OrderBy(item => item.Id)
        };
    }

    private static IQueryable<OrderItemDto> ProjectOrderItemDtos(IQueryable<OrderItem> items)
    {
        return items.Select(item => new OrderItemDto
        {
            Id = item.Id,
            OrderId = item.OrderId,
            OrderNumber = item.Order == null ? string.Empty : item.Order.OrderNumber,
            CourseId = item.CourseId,
            CourseCode = item.CourseCodeSnapshot,
            CourseTitle = item.CourseTitleSnapshot,
            SemesterName = item.SemesterNameSnapshot,
            LecturerFullName = item.LecturerSnapshot,
            Quantity = item.Quantity,
            UnitPrice = item.UnitPrice,
            LineTotal = item.LineTotal,
            EnrollmentCount = item.Enrollments.Count(enrollment => !enrollment.IsDeleted)
        });
    }
}
