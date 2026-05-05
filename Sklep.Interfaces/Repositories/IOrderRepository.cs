using Sklep.Models.DTO.Orders;
using Sklep.Models.Requests.Orders;

namespace Sklep.Interfaces.Repositories;

public interface IOrderRepository
{
    Task<IList<OrderDto>> GetAllAsync();
    Task<OrderDto?> GetByIdAsync(int id);
    Task<OrderDto> CreateAsync(CreateOrderRequest request);
    Task<OrderDto?> UpdateAsync(UpdateOrderRequest request);
    Task<OrderDto?> UpdateStatusAsync(UpdateOrderStatusRequest request);
    Task DeleteAsync(int id);
}
