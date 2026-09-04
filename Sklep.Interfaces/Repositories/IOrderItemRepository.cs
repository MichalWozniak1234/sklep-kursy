using Sklep.Models.DTO.OrderItems;
using Sklep.Models.Paging;
using Sklep.Models.Requests.OrderItems;

namespace Sklep.Interfaces.Repositories;

public interface IOrderItemRepository
{
    Task<PagedResult<OrderItemDto>> GetAllAsync(OrderItemListQuery query);
    Task<OrderItemDto?> GetByIdAsync(int id);
}
