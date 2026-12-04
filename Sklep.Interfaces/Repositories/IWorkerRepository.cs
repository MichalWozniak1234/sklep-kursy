using Sklep.Models.DTO.Workers;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Workers;

namespace Sklep.Interfaces.Repositories;

public interface IWorkerRepository
{
    Task<PagedResult<WorkerListItemDto>> GetWorkerListAsync(WorkerListQuery query);
    Task<PagedResult<WorkerPickerDto>> GetWorkerPickerItemsAsync(WorkerPickerListQuery query);
    Task<WorkerFormDto?> GetWorkerFormByIdAsync(int id);
    Task<WorkerFormDto> CreateWorkerAsync(CreateWorkerRequest request);
    Task<WorkerFormDto?> UpdateWorkerAsync(UpdateWorkerRequest request);
    Task DeleteWorkerAsync(int id);
    Task<WorkerFormDto?> UpdateWorkerPortalFunctionsAsync(int workerId, IList<int> portalFunctionIds);
}
