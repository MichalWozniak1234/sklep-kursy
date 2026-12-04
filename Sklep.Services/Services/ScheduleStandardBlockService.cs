using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Services.Services;

public class ScheduleStandardBlockService : IScheduleStandardBlockService
{
    private readonly IScheduleStandardBlockRepository _repository;
    private readonly IScheduleSettingsProvider _scheduleSettingsProvider;

    public ScheduleStandardBlockService(
        IScheduleStandardBlockRepository repository,
        IScheduleSettingsProvider scheduleSettingsProvider)
    {
        _repository = repository;
        _scheduleSettingsProvider = scheduleSettingsProvider;
    }

    public Task<IList<ScheduleStandardBlockAdminDto>> GetAllAsync()
    {
        return _repository.GetAllAsync();
    }

    public Task<ScheduleStandardBlockAdminDto?> GetByIdAsync(int id)
    {
        return _repository.GetByIdAsync(id);
    }

    public async Task<ScheduleStandardBlockAdminDto> CreateAsync(CreateScheduleStandardBlockRequest request)
    {
        var created = await _repository.CreateAsync(request);
        _scheduleSettingsProvider.InvalidateCache();
        return created;
    }

    public async Task<ScheduleStandardBlockAdminDto?> UpdateAsync(UpdateScheduleStandardBlockRequest request)
    {
        var updated = await _repository.UpdateAsync(request);
        if (updated is not null)
        {
            _scheduleSettingsProvider.InvalidateCache();
        }

        return updated;
    }

    public async Task DeleteAsync(int id)
    {
        await _repository.DeleteAsync(id);
        _scheduleSettingsProvider.InvalidateCache();
    }
}
