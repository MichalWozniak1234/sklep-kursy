using Sklep.Models.DTO.OrderItems;

namespace Sklep.Interfaces.Services
{
    public interface IOrderItemService
    {
        Task<IList<OrderItemDto>> GetAllOrderItems();
        Task<OrderItemDto?> GetOrderItem(int id);
    }
}
