using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Orders;
using Sklep.Models.Requests.Orders;

namespace Sklep.Services.Services;

public class OrderService : IOrderService
{
    private readonly IOrderRepository _orderRepository;

    public OrderService(IOrderRepository orderRepository)
    {
        _orderRepository = orderRepository;
    }

    public async Task<IList<OrderDto>> GetAllOrders()
    {
        return await _orderRepository.GetAllAsync();
    }

    public async Task<OrderDto?> GetOrder(int id)
    {
        return await _orderRepository.GetByIdAsync(id);
    }

    public async Task CreateOrder(CreateOrderRequest request)
    {
        await _orderRepository.CreateAsync(request);
    }

    public async Task UpdateOrder(UpdateOrderRequest request)
    {
        await _orderRepository.UpdateAsync(request);
    }

    public async Task UpdateOrderStatus(UpdateOrderStatusRequest request)
    {
        await _orderRepository.UpdateStatusAsync(request);
    }

    public async Task DeleteOrder(int id)
    {
        await _orderRepository.DeleteAsync(id);
    }
}
