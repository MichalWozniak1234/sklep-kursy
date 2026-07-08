using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Interfaces.Services;

public interface IScheduleStandardBlockService
{
    Task<IList<ScheduleStandardBlockAdminDto>> GetAllAsync();
    Task<ScheduleStandardBlockAdminDto?> GetByIdAsync(int id);
    Task<ScheduleStandardBlockAdminDto> CreateAsync(CreateScheduleStandardBlockRequest request);
    Task<ScheduleStandardBlockAdminDto?> UpdateAsync(UpdateScheduleStandardBlockRequest request);
    Task DeleteAsync(int id);
}
