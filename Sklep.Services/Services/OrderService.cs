using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Course;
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

    public async Task<IList<OrderListItemDto>> GetOrderListAsync()
    {
        return await _orderRepository.GetOrderListAsync();
    }

    public async Task<OrderFormDto?> GetOrderFormByIdAsync(int id)
    {
        return await _orderRepository.GetOrderFormByIdAsync(id);
    }

    public async Task<OrderFormDto?> GetOrderFormByOrderNumberAsync(string orderNumber)
    {
        return await _orderRepository.GetOrderFormByOrderNumberAsync(orderNumber);
    }

    public async Task<IList<CoursePickerDto>> GetCoursePickerItemsForOrder(
        int buyerProfileId,
        int? excludedOrderId = null)
    {
        return await _orderRepository.GetCoursePickerItemsForOrderAsync(buyerProfileId, excludedOrderId);
    }

    public async Task<OrderFormDto> CreateOrderAsync(CreateOrderRequest request)
    {
        return await _orderRepository.CreateOrderAsync(request);
    }

    public async Task<OrderFormDto?> UpdateOrderAsync(UpdateOrderRequest request)
    {
        return await _orderRepository.UpdateOrderAsync(request);
    }

    public async Task<OrderFormDto?> UpdateOrderStatusAsync(UpdateOrderStatusRequest request)
    {
        return await _orderRepository.UpdateOrderStatusAsync(request);
    }

    public async Task<bool> UpdateLatestPaymentIdentifiersAsync(
        int orderId,
        string providerPaymentId,
        string transactionReference)
    {
        return await _orderRepository.UpdateLatestPaymentIdentifiersAsync(
            orderId,
            providerPaymentId,
            transactionReference);
    }

    public async Task<bool> MarkLatestPaymentAsSucceededAsync(int orderId, DateTime? paidAt = null)
    {
        return await _orderRepository.MarkLatestPaymentAsSucceededAsync(orderId, paidAt);
    }

    public async Task DeleteOrderAsync(int id)
    {
        await _orderRepository.DeleteOrderAsync(id);
    }
}
