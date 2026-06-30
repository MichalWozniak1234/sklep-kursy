using Sklep.Models.DTO.Workers;

namespace Sklep.Interfaces.Services;

public interface IWorkerPortalAccountService
{
    Task<CreateWorkerPortalAccountResultDto> CreatePortalAccountAsync(int workerId);
}
