using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.OrderItems;

namespace Sklep.Services.Services;

public class OrderItemService : IOrderItemService
{
    private readonly IOrderItemRepository _orderItemRepository;

    public OrderItemService(IOrderItemRepository orderItemRepository)
    {
        _orderItemRepository = orderItemRepository;
    }

    public async Task<IList<OrderItemDto>> GetAllOrderItems()
    {
        return await _orderItemRepository.GetAllAsync();
    }

    public async Task<OrderItemDto?> GetOrderItem(int id)
    {
        return await _orderItemRepository.GetByIdAsync(id);
    }
}
