using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Buyers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Services.Services;

public class BuyerService : IBuyerService
{
    private readonly IBuyerRepository _buyerRepository;

    public BuyerService(IBuyerRepository buyerRepository)
    {
        _buyerRepository = buyerRepository;
    }

    public Task<PagedResult<BuyerListItemDto>> GetBuyerListAsync(BuyerListQuery query)
    {
        return _buyerRepository.GetBuyerListAsync(query);
    }

    public async Task<PagedResult<BuyerPickerDto>> GetBuyerPickerItemsAsync(BuyerPickerListQuery query)
    {
        return await _buyerRepository.GetBuyerPickerItemsAsync(query);
    }

    public Task<PagedResult<BuyerAccountPickerDto>> GetAvailableAccounts(BuyerAccountListQuery query)
    {
        return _buyerRepository.GetAvailableAccountsAsync(query);
    }

    public async Task<BuyerFormDto?> GetBuyerFormByIdAsync(int id)
    {
        return await _buyerRepository.GetBuyerFormByIdAsync(id);
    }

    public async Task<BuyerFormDto> CreateBuyerAsync(CreateBuyerRequest request)
    {
        return await _buyerRepository.CreateBuyerAsync(request);
    }

    public async Task<BuyerFormDto> CreateMyBuyerProfileAsync(string userId, CreateMyBuyerProfileRequest request)
    {
        return await _buyerRepository.CreateMyBuyerProfileAsync(userId, request);
    }

    public async Task<int> ResolveBuyerProfileIdForCheckoutAsync(string userId)
    {
        return await _buyerRepository.ResolveBuyerProfileIdForCheckoutAsync(userId);
    }

    public async Task<BuyerFormDto?> UpdateBuyerAsync(UpdateBuyerRequest request)
    {
        return await _buyerRepository.UpdateBuyerAsync(request);
    }

    public async Task DeleteBuyerAsync(int id)
    {
        await _buyerRepository.DeleteBuyerAsync(id);
    }
}
