using Sklep.Models.DTO.Course;
using Sklep.Models.DTO.Orders;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Orders;

namespace Sklep.Interfaces.Services
{
    public interface IOrderService
    {
    Task<PagedResult<OrderListItemDto>> GetOrderListAsync(OrderListQuery query);
    Task<OrderFormDto?> GetOrderFormByIdAsync(int id);
    Task<OrderFormDto?> GetOrderFormByOrderNumberAsync(string orderNumber);
    Task<PagedResult<CoursePickerDto>> GetCoursePickerItemsForOrder(OrderCoursePickerListQuery query);
    Task<OrderFormDto> CreateOrderAsync(CreateOrderRequest request);
    Task<OrderFormDto?> UpdateOrderAsync(UpdateOrderRequest request);
    Task<OrderFormDto?> UpdateOrderStatusAsync(UpdateOrderStatusRequest request);
    Task<bool> UpdateLatestPaymentIdentifiersAsync(int orderId, string providerPaymentId, string transactionReference);
    Task<bool> MarkLatestPaymentAsSucceededAsync(int orderId, DateTime? paidAt = null);
    Task DeleteOrderAsync(int id);
}
}
