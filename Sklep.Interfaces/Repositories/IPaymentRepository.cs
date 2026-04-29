using Sklep.Models.DTO.Payments;

namespace Sklep.Interfaces.Repositories;

public interface IPaymentRepository
{
    Task<IList<PaymentDto>> GetAllAsync();
    Task<PaymentDto?> GetByIdAsync(int id);
}
