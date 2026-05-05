using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.SystemParameters;
using Sklep.Models.Requests.SystemParameters;

namespace Sklep.Services.Services;

public class SystemParameterService : ISystemParameterService
{
    private readonly ISystemParameterRepository _systemParameterRepository;

    public SystemParameterService(ISystemParameterRepository systemParameterRepository)
    {
        _systemParameterRepository = systemParameterRepository;
    }

    public async Task<IList<SystemParameterDto>> GetAllSystemParameters()
    {
        return await _systemParameterRepository.GetAllAsync();
    }

    public async Task<SystemParameterDto?> GetSystemParameterByKey(string key)
    {
        return await _systemParameterRepository.GetByKeyAsync(key);
    }

    public async Task UpdateSystemParameter(UpdateSystemParameterRequest request)
    {
        await _systemParameterRepository.UpdateAsync(request);
    }
}
