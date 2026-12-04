using Sklep.Models.DTO.Payments;
using Sklep.Models.Requests.Payments;

namespace Sklep.Interfaces.Repositories;

public interface IPaymentRepository
{
    Task<PaymentListPageDto> GetPaymentListAsync(PaymentListQuery query);
    Task<IList<PaymentListItemDto>> GetPaymentExportListAsync(PaymentListQuery query);
    Task<PaymentFormDto?> GetPaymentFormByIdAsync(int id);
}
