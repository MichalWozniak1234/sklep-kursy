using Sklep.Models.DTO.Buyers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Interfaces.Repositories;

public interface IBuyerRepository
{
    Task<PagedResult<BuyerListItemDto>> GetBuyerListAsync(BuyerListQuery query);
    Task<PagedResult<BuyerPickerDto>> GetBuyerPickerItemsAsync(BuyerPickerListQuery query);
    Task<PagedResult<BuyerAccountPickerDto>> GetAvailableAccountsAsync(BuyerAccountListQuery query);
    Task<BuyerFormDto?> GetBuyerFormByIdAsync(int id);
    Task<BuyerFormDto> CreateBuyerAsync(CreateBuyerRequest request);
    Task<BuyerFormDto> CreateMyBuyerProfileAsync(string userId, CreateMyBuyerProfileRequest request);
    Task<int> ResolveBuyerProfileIdForCheckoutAsync(string userId);
    Task<BuyerFormDto?> UpdateBuyerAsync(UpdateBuyerRequest request);
    Task DeleteBuyerAsync(int id);
}
