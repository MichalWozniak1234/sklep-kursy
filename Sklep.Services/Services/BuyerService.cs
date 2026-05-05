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

    public async Task<IList<BuyerDto>> GetAllBuyers()
    {
        return await _buyerRepository.GetAllAsync();
    }

    public async Task<IList<BuyerAccountPickerDto>> GetAvailableAccounts()
    {
        return await _buyerRepository.GetAvailableAccountsAsync();
    }

    public async Task<BuyerDto?> GetBuyer(int id)
    {
        return await _buyerRepository.GetByIdAsync(id);
    }

    public async Task<BuyerDto> CreateBuyer(CreateBuyerRequest request)
    {
        return await _buyerRepository.CreateAsync(request);
    }

    public async Task<BuyerDto?> UpdateBuyer(UpdateBuyerRequest request)
    {
        return await _buyerRepository.UpdateAsync(request);
    }

    public async Task DeleteBuyer(int id)
    {
        await _buyerRepository.DeleteAsync(id);
    }
}
