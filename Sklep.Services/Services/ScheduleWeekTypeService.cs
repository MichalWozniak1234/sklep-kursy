using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.ScheduleWeekTypes;
using Sklep.Models.Requests.ScheduleWeekTypes;

namespace Sklep.Services.Services;

public class ScheduleWeekTypeService : IScheduleWeekTypeService
{
    private readonly IScheduleWeekTypeRepository _scheduleWeekTypeRepository;

    public ScheduleWeekTypeService(IScheduleWeekTypeRepository scheduleWeekTypeRepository)
    {
        _scheduleWeekTypeRepository = scheduleWeekTypeRepository;
    }

    public async Task<IList<ScheduleWeekTypeDto>> GetAllScheduleWeekTypes()
    {
        return await _scheduleWeekTypeRepository.GetAllAsync();
    }

    public async Task<ScheduleWeekTypeDto?> GetScheduleWeekType(int id)
    {
        return await _scheduleWeekTypeRepository.GetByIdAsync(id);
    }

    public async Task<ScheduleWeekTypeDto> CreateScheduleWeekType(CreateScheduleWeekTypeRequest request)
    {
        return await _scheduleWeekTypeRepository.CreateAsync(request);
    }

    public async Task<ScheduleWeekTypeDto?> UpdateScheduleWeekType(UpdateScheduleWeekTypeRequest request)
    {
        return await _scheduleWeekTypeRepository.UpdateAsync(request);
    }

    public async Task DeleteScheduleWeekType(int id)
    {
        await _scheduleWeekTypeRepository.DeleteAsync(id);
    }
}
