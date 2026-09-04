using Sklep.Models.DTO.Workers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Workers;

namespace Sklep.Interfaces.Services;

public interface IWorkerService
{
    Task<PagedResult<WorkerListItemDto>> GetWorkerList(WorkerListQuery query);
    Task<PagedResult<WorkerPickerDto>> GetWorkerPickerItems(WorkerPickerListQuery query);
    Task<WorkerFormDto?> GetWorkerForm(int id);
    Task<WorkerFormDto> CreateWorker(CreateWorkerRequest request);
    Task<WorkerFormDto?> UpdateWorker(UpdateWorkerRequest request);
    Task DeleteWorker(int id);
    Task<CreateWorkerPortalAccountResultDto> CreatePortalAccount(int id);
    Task<WorkerFormDto?> UpdateWorkerPortalFunctions(int id, UpdateWorkerPortalFunctionsRequest request);
}
