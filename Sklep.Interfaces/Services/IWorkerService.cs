using Sklep.Models.DTO.Workers;
using Sklep.Models.Requests.Workers;

namespace Sklep.Interfaces.Services;

public interface IWorkerService
{
    Task<IList<WorkerListItemDto>> GetWorkerList();
    Task<IList<WorkerPickerDto>> GetWorkerPickerItems();
    Task<WorkerFormDto?> GetWorkerForm(int id);
    Task<WorkerFormDto> CreateWorker(CreateWorkerRequest request);
    Task<WorkerFormDto?> UpdateWorker(UpdateWorkerRequest request);
    Task DeleteWorker(int id);
    Task<CreateWorkerPortalAccountResultDto> CreatePortalAccount(int id);
    Task<WorkerFormDto?> UpdateWorkerPortalFunctions(int id, UpdateWorkerPortalFunctionsRequest request);
}
