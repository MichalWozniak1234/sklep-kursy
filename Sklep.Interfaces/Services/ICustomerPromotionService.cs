using Sklep.Models.DTO.Students;

namespace Sklep.Interfaces.Services;

public interface ICustomerPromotionService
{
    Task<CustomerPromotionResultDto> PromoteAfterPaidOrderAsync(int orderId);
}
