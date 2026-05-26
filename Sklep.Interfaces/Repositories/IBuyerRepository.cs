using Sklep.Models.DTO.Buyers;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Interfaces.Repositories;

public interface IBuyerRepository
{
    Task<IList<BuyerListItemDto>> GetBuyerListAsync();
    Task<IList<BuyerPickerDto>> GetBuyerPickerItemsAsync();
    Task<IList<BuyerAccountPickerDto>> GetAvailableAccountsAsync();
    Task<BuyerFormDto?> GetBuyerFormByIdAsync(int id);
    Task<BuyerFormDto> CreateBuyerAsync(CreateBuyerRequest request);
    Task<BuyerFormDto> CreateMyBuyerProfileAsync(string userId, CreateMyBuyerProfileRequest request);
    Task<int> ResolveBuyerProfileIdForCheckoutAsync(string userId);
    Task<BuyerFormDto?> UpdateBuyerAsync(UpdateBuyerRequest request);
    Task DeleteBuyerAsync(int id);
}
