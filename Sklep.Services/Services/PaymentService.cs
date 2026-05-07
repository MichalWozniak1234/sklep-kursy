using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Payments;

namespace Sklep.Services.Services;

public class PaymentService : IPaymentService
{
    private readonly IPaymentRepository _paymentRepository;

    public PaymentService(IPaymentRepository paymentRepository)
    {
        _paymentRepository = paymentRepository;
    }

    public async Task<IList<PaymentListItemDto>> GetPaymentList()
    {
        return await _paymentRepository.GetPaymentListAsync();
    }

    public async Task<PaymentFormDto?> GetPaymentForm(int id)
    {
        return await _paymentRepository.GetPaymentFormByIdAsync(id);
    }
}
