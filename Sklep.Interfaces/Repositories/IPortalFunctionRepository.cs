using Sklep.Models.DTO.PortalFunctions;

namespace Sklep.Interfaces.Repositories;

public interface IPortalFunctionRepository
{
    Task<IList<PortalFunctionDto>> GetAllAsync();
}
