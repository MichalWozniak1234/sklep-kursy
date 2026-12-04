using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.PortalFunctions;

namespace Sklep.Services.Services;

public class PortalFunctionService : IPortalFunctionService
{
    private readonly IPortalFunctionRepository _portalFunctionRepository;

    public PortalFunctionService(IPortalFunctionRepository portalFunctionRepository)
    {
        _portalFunctionRepository = portalFunctionRepository;
    }

    public Task<IList<PortalFunctionDto>> GetAll()
    {
        return _portalFunctionRepository.GetAllAsync();
    }
}
