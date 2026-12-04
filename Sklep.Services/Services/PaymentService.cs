using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Payments;
using Sklep.Models.Requests.Payments;

namespace Sklep.Services.Services;

public class PaymentService : IPaymentService
{
    private readonly IPaymentRepository _paymentRepository;

    public PaymentService(IPaymentRepository paymentRepository)
    {
        _paymentRepository = paymentRepository;
    }

    public async Task<PaymentListPageDto> GetPaymentList(PaymentListQuery query)
    {
        return await _paymentRepository.GetPaymentListAsync(query);
    }

    public async Task<IList<PaymentListItemDto>> GetPaymentExportList(PaymentListQuery query)
    {
        return await _paymentRepository.GetPaymentExportListAsync(query);
    }

    public async Task<PaymentFormDto?> GetPaymentForm(int id)
    {
        return await _paymentRepository.GetPaymentFormByIdAsync(id);
    }
}
