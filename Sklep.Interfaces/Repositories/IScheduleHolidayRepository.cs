using Sklep.Models.DTO.ScheduleHolidays;
using Sklep.Models.Requests.ScheduleHolidays;

namespace Sklep.Interfaces.Repositories;

public interface IScheduleHolidayRepository
{
    Task<IList<ScheduleHolidayDto>> GetAllAsync();
    Task<ScheduleHolidayDto?> GetByIdAsync(int id);
    Task<ScheduleHolidayDto> CreateAsync(CreateScheduleHolidayRequest request);
    Task<ScheduleHolidayDto?> UpdateAsync(UpdateScheduleHolidayRequest request);
    Task DeleteAsync(int id);
}
