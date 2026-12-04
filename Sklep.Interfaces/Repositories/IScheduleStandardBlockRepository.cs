using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Interfaces.Repositories;

public interface IScheduleStandardBlockRepository
{
    Task<IReadOnlyList<ScheduleStandardBlockDto>> GetActiveStandardBlocksAsync();
    Task<IList<ScheduleStandardBlockAdminDto>> GetAllAsync();
    Task<ScheduleStandardBlockAdminDto?> GetByIdAsync(int id);
    Task<ScheduleStandardBlockAdminDto> CreateAsync(CreateScheduleStandardBlockRequest request);
    Task<ScheduleStandardBlockAdminDto?> UpdateAsync(UpdateScheduleStandardBlockRequest request);
    Task DeleteAsync(int id);
}
