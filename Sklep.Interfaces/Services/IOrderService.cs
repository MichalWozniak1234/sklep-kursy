using Sklep.Models.DTO.Orders;
using Sklep.Models.Requests.Orders;

namespace Sklep.Interfaces.Services
{
    public interface IOrderService
    {
        Task<IList<OrderDto>> GetAllOrders();
        Task<OrderDto?> GetOrder(int id);
        Task<OrderDto> CreateOrder(CreateOrderRequest request);
        Task<OrderDto?> UpdateOrder(UpdateOrderRequest request);
        Task<OrderDto?> UpdateOrderStatus(UpdateOrderStatusRequest request);
        Task DeleteOrder(int id);
    }
}
