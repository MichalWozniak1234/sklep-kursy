using Sklep.Models.DTO.Payments;
using Sklep.Models.Requests.Payments;

namespace Sklep.Interfaces.Services
{
    public interface IPaymentService
    {
        Task<PaymentListPageDto> GetPaymentList(PaymentListQuery query);
        Task<IList<PaymentListItemDto>> GetPaymentExportList(PaymentListQuery query);
        Task<PaymentFormDto?> GetPaymentForm(int id);
    }
}
