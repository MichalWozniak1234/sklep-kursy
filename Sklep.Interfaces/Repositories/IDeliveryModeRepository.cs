using Sklep.Models.DTO.DeliveryModes;
using Sklep.Models.Requests.DeliveryModes;

namespace Sklep.Interfaces.Repositories;

public interface IDeliveryModeRepository
{
    Task<IList<DeliveryModeDto>> GetAllAsync();
    Task<DeliveryModeDto?> GetByIdAsync(int id);
    Task<DeliveryModeDto> CreateAsync(CreateDeliveryModeRequest request);
    Task<DeliveryModeDto?> UpdateAsync(UpdateDeliveryModeRequest request);
    Task DeleteAsync(int id);
}
