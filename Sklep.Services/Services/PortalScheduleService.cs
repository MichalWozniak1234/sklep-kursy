using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.PortalSchedule;
using Sklep.Models.Paging;
using Sklep.Models.Requests.PortalSchedule;

namespace Sklep.Services.Services;

public class PortalScheduleService : IPortalScheduleService
{
    private readonly IPortalScheduleRepository _portalScheduleRepository;

    public PortalScheduleService(IPortalScheduleRepository portalScheduleRepository)
    {
        _portalScheduleRepository = portalScheduleRepository;
    }

    public Task<PortalScheduleSemestersResponseDto> GetSemestersAsync()
    {
        return _portalScheduleRepository.GetSemestersAsync();
    }

    public Task<PagedResult<PortalScheduleFilterOptionDto>> GetFilterOptionsAsync(
        PortalScheduleFilterOptionsQuery query)
    {
        return _portalScheduleRepository.GetFilterOptionsAsync(query);
    }

    public Task<PortalScheduleRangeResponseDto> GetRangeAsync(
        string userId,
        bool includeStudentCourses,
        bool includeEmployeeCourses,
        PortalScheduleRangeQuery query)
    {
        return _portalScheduleRepository.GetMeetingsForRangeAsync(
            userId,
            includeStudentCourses,
            includeEmployeeCourses,
            query);
    }

    public async Task<PortalScheduleWeekResponseDto> GetMyWeekAsync(
        string userId,
        bool includeStudentCourses,
        bool includeEmployeeCourses,
        DateTime weekStartUtc)
    {
        var semesters = await _portalScheduleRepository.GetSemestersAsync();
        var semesterId = semesters.DefaultSemesterId
            ?? semesters.Semesters.FirstOrDefault()?.Id
            ?? 0;

        if (semesterId <= 0)
        {
            var normalizedWeekStartUtc = weekStartUtc.Kind == DateTimeKind.Utc
                ? weekStartUtc
                : weekStartUtc.ToUniversalTime();

            return new PortalScheduleWeekResponseDto
            {
                WeekStartUtc = normalizedWeekStartUtc,
                WeekEndUtc = normalizedWeekStartUtc.AddDays(7),
                Items = []
            };
        }

        var range = await _portalScheduleRepository.GetMeetingsForRangeAsync(
            userId,
            includeStudentCourses,
            includeEmployeeCourses,
            new PortalScheduleRangeQuery
            {
                SemesterId = semesterId,
                Scope = "my"
            });

        var normalizedStart = weekStartUtc.Kind == DateTimeKind.Utc
            ? weekStartUtc
            : weekStartUtc.ToUniversalTime();
        var normalizedEnd = normalizedStart.AddDays(7);

        var weekItems = range.Items
            .Where(item => item.StartAt >= normalizedStart && item.StartAt < normalizedEnd)
            .OrderBy(item => item.StartAt)
            .ToList();

        return new PortalScheduleWeekResponseDto
        {
            WeekStartUtc = normalizedStart,
            WeekEndUtc = normalizedEnd,
            Items = weekItems
        };
    }
}
