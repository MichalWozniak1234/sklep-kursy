using Sklep.Models.DTO.Payments;

namespace Sklep.Interfaces.Services
{
    public interface IPaymentService
    {
        Task<IList<PaymentListItemDto>> GetPaymentList();
        Task<PaymentFormDto?> GetPaymentForm(int id);
    }
}
