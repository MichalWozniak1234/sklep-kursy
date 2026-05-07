using Sklep.Models.DTO.Course;
using Sklep.Models.DTO.Orders;
using Sklep.Models.Requests.Orders;

namespace Sklep.Interfaces.Services
{
    public interface IOrderService
    {
        Task<IList<OrderListItemDto>> GetOrderListAsync();
        Task<OrderFormDto?> GetOrderFormByIdAsync(int id);
        Task<IList<CoursePickerDto>> GetCoursePickerItemsForOrder(int buyerProfileId, int? excludedOrderId = null);
        Task<OrderFormDto> CreateOrderAsync(CreateOrderRequest request);
        Task<OrderFormDto?> UpdateOrderAsync(UpdateOrderRequest request);
        Task<OrderFormDto?> UpdateOrderStatusAsync(UpdateOrderStatusRequest request);
        Task DeleteOrderAsync(int id);
    }
}
