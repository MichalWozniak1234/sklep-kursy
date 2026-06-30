using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.DeliveryModes;
using Sklep.Models.Requests.DeliveryModes;

namespace Sklep.Services.Services;

public class DeliveryModeService : IDeliveryModeService
{
    private readonly IDeliveryModeRepository _deliveryModeRepository;

    public DeliveryModeService(IDeliveryModeRepository deliveryModeRepository)
    {
        _deliveryModeRepository = deliveryModeRepository;
    }

    public async Task<IList<DeliveryModeDto>> GetAllDeliveryModes()
    {
        return await _deliveryModeRepository.GetAllAsync();
    }

    public async Task<DeliveryModeDto?> GetDeliveryMode(int id)
    {
        return await _deliveryModeRepository.GetByIdAsync(id);
    }

    public async Task<DeliveryModeDto> CreateDeliveryMode(CreateDeliveryModeRequest request)
    {
        return await _deliveryModeRepository.CreateAsync(request);
    }

    public async Task<DeliveryModeDto?> UpdateDeliveryMode(UpdateDeliveryModeRequest request)
    {
        return await _deliveryModeRepository.UpdateAsync(request);
    }

    public async Task DeleteDeliveryMode(int id)
    {
        await _deliveryModeRepository.DeleteAsync(id);
    }
}
