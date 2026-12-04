using Sklep.Models.DTO.OrderItems;
using Sklep.Models.Paging;
using Sklep.Models.Requests.OrderItems;

namespace Sklep.Interfaces.Services
{
    public interface IOrderItemService
    {
        Task<PagedResult<OrderItemDto>> GetAllOrderItems(OrderItemListQuery query);
        Task<OrderItemDto?> GetOrderItem(int id);
    }
}
