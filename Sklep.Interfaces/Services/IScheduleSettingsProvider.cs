using Sklep.Models.DTO.Schedule;

namespace Sklep.Interfaces.Services;

public interface IScheduleSettingsProvider
{
    Task<ScheduleSettingsDto> GetSettingsAsync();
    Task<int> GetLessonHourMinutesAsync();
    Task<int> GetStandardBlockMinutesAsync();
    Task<IReadOnlyList<ScheduleStandardBlockDto>> GetStandardBlocksAsync();
    void InvalidateCache();
}
