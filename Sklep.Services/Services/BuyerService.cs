using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Buyers;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Services.Services;

public class BuyerService : IBuyerService
{
    private readonly IBuyerRepository _buyerRepository;

    public BuyerService(IBuyerRepository buyerRepository)
    {
        _buyerRepository = buyerRepository;
    }

    public async Task<IList<BuyerListItemDto>> GetBuyerListAsync()
    {
        return await _buyerRepository.GetBuyerListAsync();
    }

    public async Task<IList<BuyerPickerDto>> GetBuyerPickerItemsAsync()
    {
        return await _buyerRepository.GetBuyerPickerItemsAsync();
    }

    public async Task<IList<BuyerAccountPickerDto>> GetAvailableAccounts()
    {
        return await _buyerRepository.GetAvailableAccountsAsync();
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
