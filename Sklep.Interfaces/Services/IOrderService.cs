using Sklep.Models.DTO.Orders;
using Sklep.Models.Requests.Orders;

namespace Sklep.Interfaces.Services
{
    public interface IOrderService
    {
        Task<IList<OrderDto>> GetAllOrders();
        Task<OrderDto?> GetOrder(int id);
        Task CreateOrder(CreateOrderRequest request);
        Task UpdateOrder(UpdateOrderRequest request);
        Task UpdateOrderStatus(UpdateOrderStatusRequest request);
        Task DeleteOrder(int id);
    }
}
