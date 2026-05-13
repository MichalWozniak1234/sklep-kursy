using Sklep.Models.DTO.ScheduleHolidays;
using Sklep.Models.Requests.ScheduleHolidays;

namespace Sklep.Interfaces.Services;

public interface IScheduleHolidayService
{
    Task<IList<ScheduleHolidayDto>> GetAllScheduleHolidays();
    Task<ScheduleHolidayDto?> GetScheduleHoliday(int id);
    Task<ScheduleHolidayDto> CreateScheduleHoliday(CreateScheduleHolidayRequest request);
    Task<ScheduleHolidayDto?> UpdateScheduleHoliday(UpdateScheduleHolidayRequest request);
    Task DeleteScheduleHoliday(int id);
}
