using Sklep.Models.DTO.ScheduleWeekTypes;
using Sklep.Models.Requests.ScheduleWeekTypes;

namespace Sklep.Interfaces.Services;

public interface IScheduleWeekTypeService
{
    Task<IList<ScheduleWeekTypeDto>> GetAllScheduleWeekTypes();
    Task<ScheduleWeekTypeDto?> GetScheduleWeekType(int id);
    Task<ScheduleWeekTypeDto> CreateScheduleWeekType(CreateScheduleWeekTypeRequest request);
    Task<ScheduleWeekTypeDto?> UpdateScheduleWeekType(UpdateScheduleWeekTypeRequest request);
    Task DeleteScheduleWeekType(int id);
}
