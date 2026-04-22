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

    public async Task<IList<PaymentDto>> GetAllPayments()
    {
        return await _paymentRepository.GetAllAsync();
    }

    public async Task<PaymentDto?> GetPayment(int id)
    {
        return await _paymentRepository.GetByIdAsync(id);
    }
}
