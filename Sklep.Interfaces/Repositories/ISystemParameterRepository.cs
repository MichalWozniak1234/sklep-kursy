using Sklep.Models.DTO.SystemParameters;
using Sklep.Models.Requests.SystemParameters;

namespace Sklep.Interfaces.Repositories;

public interface ISystemParameterRepository
{
    Task<IList<SystemParameterDto>> GetAllAsync();
    Task<SystemParameterDto?> GetByKeyAsync(string key);
    Task UpdateAsync(UpdateSystemParameterRequest request);
}
