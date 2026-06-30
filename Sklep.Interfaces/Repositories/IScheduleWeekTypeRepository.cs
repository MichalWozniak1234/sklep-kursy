using Sklep.Models.DTO.ScheduleWeekTypes;
using Sklep.Models.Requests.ScheduleWeekTypes;

namespace Sklep.Interfaces.Repositories;

public interface IScheduleWeekTypeRepository
{
    Task<IList<ScheduleWeekTypeDto>> GetAllAsync();
    Task<ScheduleWeekTypeDto?> GetByIdAsync(int id);
    Task<ScheduleWeekTypeDto> CreateAsync(CreateScheduleWeekTypeRequest request);
    Task<ScheduleWeekTypeDto?> UpdateAsync(UpdateScheduleWeekTypeRequest request);
    Task DeleteAsync(int id);
}
