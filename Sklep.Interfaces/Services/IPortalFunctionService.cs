using Sklep.Models.DTO.PortalFunctions;

namespace Sklep.Interfaces.Services;

public interface IPortalFunctionService
{
    Task<IList<PortalFunctionDto>> GetAll();
}
