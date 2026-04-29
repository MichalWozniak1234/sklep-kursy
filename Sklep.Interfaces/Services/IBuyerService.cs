using Sklep.Models.DTO.Buyers;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Interfaces.Services
{
    public interface IBuyerService
    {
        Task<IList<BuyerDto>> GetAllBuyers();
        Task<IList<BuyerAccountPickerDto>> GetAvailableAccounts();
        Task<BuyerDto?> GetBuyer(int id);
        Task CreateBuyer(CreateBuyerRequest request);
        Task UpdateBuyer(UpdateBuyerRequest request);
        Task DeleteBuyer(int id);
    }
}
