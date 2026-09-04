using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.OrderItems;
using Sklep.Models.Paging;
using Sklep.Models.Requests.OrderItems;

namespace Sklep.Services.Services;

public class OrderItemService : IOrderItemService
{
    private readonly IOrderItemRepository _orderItemRepository;

    public OrderItemService(IOrderItemRepository orderItemRepository)
    {
        _orderItemRepository = orderItemRepository;
    }

    public async Task<PagedResult<OrderItemDto>> GetAllOrderItems(OrderItemListQuery query)
    {
        return await _orderItemRepository.GetAllAsync(query);
    }

    public async Task<OrderItemDto?> GetOrderItem(int id)
    {
        return await _orderItemRepository.GetByIdAsync(id);
    }
}
