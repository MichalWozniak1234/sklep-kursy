using Microsoft.Extensions.Caching.Memory;
using Sklep.Interfaces.Repositories;
using Sklep.Models;
using Sklep.Models.DTO.Schedule;
using Sklep.Models.DTO.SystemParameters;
using Sklep.Models.Requests.SystemParameters;
using Sklep.Models.Requests.Schedule;
using Sklep.Services.Schedule;
using Xunit;

namespace Sklep.Tests;

public class ScheduleSettingsProviderTests
{
    [Fact]
    public async Task GetSettingsAsync_ReadsLessonHourMinutesAndBlocks()
    {
        var provider = new ScheduleSettingsProvider(
            new FakeSystemParameterRepository("60"),
            new FakeScheduleStandardBlockRepository(
            [
                new ScheduleStandardBlockDto
                {
                    Index = 0,
                    StartMinutes = 480,
                    EndMinutes = 600,
                    Label = "08:00 - 10:00",
                }
            ]),
            new MemoryCache(new MemoryCacheOptions()));

        var settings = await provider.GetSettingsAsync();

        Assert.Equal(60, settings.LessonHourMinutes);
        Assert.Equal(120, settings.StandardBlockMinutes);
        Assert.Single(settings.StandardBlocks);
        Assert.Equal("08:00 - 10:00", settings.StandardBlocks[0].Label);
    }

    [Fact]
    public async Task GetLessonHourMinutesAsync_FallsBackToDefaultForInvalidValue()
    {
        var provider = new ScheduleSettingsProvider(
            new FakeSystemParameterRepository("10"),
            new FakeScheduleStandardBlockRepository([]),
            new MemoryCache(new MemoryCacheOptions()));

        var minutes = await provider.GetLessonHourMinutesAsync();

        Assert.Equal(LessonHourConstants.DefaultMinutesPerLessonHour, minutes);
    }

    private sealed class FakeSystemParameterRepository(string value) : ISystemParameterRepository
    {
        public Task<IList<SystemParameterDto>> GetAllAsync() =>
            Task.FromResult<IList<SystemParameterDto>>([]);

        public Task<SystemParameterDto?> GetByKeyAsync(string key) =>
            Task.FromResult<SystemParameterDto?>(new SystemParameterDto
            {
                Key = key,
                Value = value,
            });

        public Task UpdateAsync(UpdateSystemParameterRequest request) =>
            throw new NotImplementedException();
    }

    private sealed class FakeScheduleStandardBlockRepository(
        IReadOnlyList<ScheduleStandardBlockDto> blocks) : IScheduleStandardBlockRepository
    {
        public Task<IReadOnlyList<ScheduleStandardBlockDto>> GetActiveStandardBlocksAsync() =>
            Task.FromResult(blocks);

        public Task<IList<ScheduleStandardBlockAdminDto>> GetAllAsync() =>
            Task.FromResult<IList<ScheduleStandardBlockAdminDto>>([]);

        public Task<ScheduleStandardBlockAdminDto?> GetByIdAsync(int id) =>
            Task.FromResult<ScheduleStandardBlockAdminDto?>(null);

        public Task<ScheduleStandardBlockAdminDto> CreateAsync(CreateScheduleStandardBlockRequest request) =>
            throw new NotImplementedException();

        public Task<ScheduleStandardBlockAdminDto?> UpdateAsync(UpdateScheduleStandardBlockRequest request) =>
            Task.FromResult<ScheduleStandardBlockAdminDto?>(null);

        public Task DeleteAsync(int id) =>
            Task.CompletedTask;
    }
}
