namespace Sklep.Interfaces.Services;

public interface IOrderFulfillmentService
{
    Task OnOrderPaidAsync(int orderId);
}
