using Sklep.Models.DTO.PortalSchedule;
using Sklep.Models.Paging;
using Sklep.Models.Requests.PortalSchedule;

namespace Sklep.Interfaces.Services;

public interface IPortalScheduleService
{
    Task<PortalScheduleSemestersResponseDto> GetSemestersAsync();

    Task<PagedResult<PortalScheduleFilterOptionDto>> GetFilterOptionsAsync(
        PortalScheduleFilterOptionsQuery query);

    Task<PortalScheduleRangeResponseDto> GetRangeAsync(
        string userId,
        bool includeStudentCourses,
        bool includeEmployeeCourses,
        PortalScheduleRangeQuery query);

    Task<PortalScheduleWeekResponseDto> GetMyWeekAsync(
        string userId,
        bool includeStudentCourses,
        bool includeEmployeeCourses,
        DateTime weekStartUtc);
}
