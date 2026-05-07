using Sklep.Models.DTO.Payments;

namespace Sklep.Interfaces.Repositories;

public interface IPaymentRepository
{
    Task<IList<PaymentListItemDto>> GetPaymentListAsync();
    Task<PaymentFormDto?> GetPaymentFormByIdAsync(int id);
}
