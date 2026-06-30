using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.ScheduleHolidays;
using Sklep.Models.Requests.ScheduleHolidays;

namespace Sklep.Services.Services;

public class ScheduleHolidayService : IScheduleHolidayService
{
    private readonly IScheduleHolidayRepository _scheduleHolidayRepository;

    public ScheduleHolidayService(IScheduleHolidayRepository scheduleHolidayRepository)
    {
        _scheduleHolidayRepository = scheduleHolidayRepository;
    }

    public async Task<IList<ScheduleHolidayDto>> GetAllScheduleHolidays()
    {
        return await _scheduleHolidayRepository.GetAllAsync();
    }

    public async Task<ScheduleHolidayDto?> GetScheduleHoliday(int id)
    {
        return await _scheduleHolidayRepository.GetByIdAsync(id);
    }

    public async Task<ScheduleHolidayDto> CreateScheduleHoliday(CreateScheduleHolidayRequest request)
    {
        return await _scheduleHolidayRepository.CreateAsync(request);
    }

    public async Task<ScheduleHolidayDto?> UpdateScheduleHoliday(UpdateScheduleHolidayRequest request)
    {
        return await _scheduleHolidayRepository.UpdateAsync(request);
    }

    public async Task DeleteScheduleHoliday(int id)
    {
        await _scheduleHolidayRepository.DeleteAsync(id);
    }
}
