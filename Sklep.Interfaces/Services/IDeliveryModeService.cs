using Sklep.Models.DTO.DeliveryModes;
using Sklep.Models.Requests.DeliveryModes;

namespace Sklep.Interfaces.Services
{
    public interface IDeliveryModeService
    {
        Task<IList<DeliveryModeDto>> GetAllDeliveryModes();
        Task<DeliveryModeDto?> GetDeliveryMode(int id);
        Task<DeliveryModeDto> CreateDeliveryMode(CreateDeliveryModeRequest request);
        Task<DeliveryModeDto?> UpdateDeliveryMode(UpdateDeliveryModeRequest request);
        Task DeleteDeliveryMode(int id);
    }
}
