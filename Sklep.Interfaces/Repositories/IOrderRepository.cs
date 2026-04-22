using Sklep.Models.DTO.Orders;
using Sklep.Models.Requests.Orders;

namespace Sklep.Interfaces.Repositories;

public interface IOrderRepository
{
    Task<IList<OrderDto>> GetAllAsync();
    Task<OrderDto?> GetByIdAsync(int id);
    Task CreateAsync(CreateOrderRequest request);
    Task UpdateAsync(UpdateOrderRequest request);
    Task UpdateStatusAsync(UpdateOrderStatusRequest request);
    Task DeleteAsync(int id);
}
