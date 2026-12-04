using Microsoft.Extensions.Caching.Memory;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models;
using Sklep.Models.DTO.Schedule;

namespace Sklep.Services.Schedule;

public class ScheduleSettingsProvider : IScheduleSettingsProvider
{
    private const string CacheKey = "schedule-settings";
    private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(2);

    private readonly ISystemParameterRepository _systemParameterRepository;
    private readonly IScheduleStandardBlockRepository _scheduleStandardBlockRepository;
    private readonly IMemoryCache _memoryCache;

    public ScheduleSettingsProvider(
        ISystemParameterRepository systemParameterRepository,
        IScheduleStandardBlockRepository scheduleStandardBlockRepository,
        IMemoryCache memoryCache)
    {
        _systemParameterRepository = systemParameterRepository;
        _scheduleStandardBlockRepository = scheduleStandardBlockRepository;
        _memoryCache = memoryCache;
    }

    public Task<ScheduleSettingsDto> GetSettingsAsync()
    {
        return _memoryCache.GetOrCreateAsync(CacheKey, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = CacheDuration;

            var lessonHourMinutes = await ReadLessonHourMinutesAsync();
            var standardBlocks = await _scheduleStandardBlockRepository.GetActiveStandardBlocksAsync();
            var standardBlockMinutes = ResolveStandardBlockMinutes(standardBlocks);

            return new ScheduleSettingsDto
            {
                LessonHourMinutes = lessonHourMinutes,
                StandardBlockMinutes = standardBlockMinutes,
                StandardBlocks = standardBlocks.ToList(),
            };
        })!;
    }

    public async Task<int> GetLessonHourMinutesAsync()
    {
        var settings = await GetSettingsAsync();
        return settings.LessonHourMinutes;
    }

    public async Task<int> GetStandardBlockMinutesAsync()
    {
        var settings = await GetSettingsAsync();
        return settings.StandardBlockMinutes;
    }

    public async Task<IReadOnlyList<ScheduleStandardBlockDto>> GetStandardBlocksAsync()
    {
        var settings = await GetSettingsAsync();
        return settings.StandardBlocks.ToList();
    }

    public void InvalidateCache()
    {
        _memoryCache.Remove(CacheKey);
    }

    private async Task<int> ReadLessonHourMinutesAsync()
    {
        var parameter = await _systemParameterRepository.GetByKeyAsync("LessonHourMinutes");
        if (parameter is null || !int.TryParse(parameter.Value, out var parsed))
        {
            return LessonHourConstants.DefaultMinutesPerLessonHour;
        }

        return parsed is >= 15 and <= 120
            ? parsed
            : LessonHourConstants.DefaultMinutesPerLessonHour;
    }

    private static int ResolveStandardBlockMinutes(IReadOnlyList<ScheduleStandardBlockDto> standardBlocks)
    {
        if (standardBlocks.Count == 0)
        {
            return ScheduleStandardBlockDefaults.GetDefaultStandardBlockMinutes();
        }

        return standardBlocks.Max(block => block.EndMinutes - block.StartMinutes);
    }
}
