using Sklep.Models.DTO.OrderItems;
using Sklep.Models.Requests.OrderItems;

namespace Sklep.Interfaces.Services
{
    public interface IOrderItemService
    {
        Task<IList<OrderItemDto>> GetAllOrderItems();
        Task<OrderItemDto?> GetOrderItem(int id);
        Task CreateOrderItem(CreateOrderItemRequest request);
        Task UpdateOrderItem(UpdateOrderItemRequest request);
        Task DeleteOrderItem(int id);
    }
}
