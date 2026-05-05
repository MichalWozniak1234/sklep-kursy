using Sklep.Models.DTO.Buyers;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Interfaces.Repositories;

public interface IBuyerRepository
{
    Task<IList<BuyerDto>> GetAllAsync();
    Task<IList<BuyerAccountPickerDto>> GetAvailableAccountsAsync();
    Task<BuyerDto?> GetByIdAsync(int id);
    Task<BuyerDto> CreateAsync(CreateBuyerRequest request);
    Task<BuyerDto?> UpdateAsync(UpdateBuyerRequest request);
    Task DeleteAsync(int id);
}
