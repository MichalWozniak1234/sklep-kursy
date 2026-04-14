using Sklep.Models.DTO.Payments;

namespace Sklep.Interfaces.Services
{
    public interface IPaymentService
    {
        Task<IList<PaymentDto>> GetAllPayments();
        Task<PaymentDto?> GetPayment(int id);
    }
}
