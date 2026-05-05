using Sklep.Models.DTO.SystemParameters;
using Sklep.Models.Requests.SystemParameters;

namespace Sklep.Interfaces.Services;

public interface ISystemParameterService
{
    Task<IList<SystemParameterDto>> GetAllSystemParameters();
    Task<SystemParameterDto?> GetSystemParameterByKey(string key);
    Task UpdateSystemParameter(UpdateSystemParameterRequest request);
}
