using Sklep.Models.DTO.Enrollments;
using Sklep.Models.DTO.PortalSchedule;
using Sklep.Models.Paging;
using Sklep.Models.Requests.PortalSchedule;

namespace Sklep.Interfaces.Repositories;

public interface IPortalScheduleRepository
{
    Task<PortalScheduleSemestersResponseDto> GetSemestersAsync();

    Task<PagedResult<PortalScheduleFilterOptionDto>> GetFilterOptionsAsync(
        PortalScheduleFilterOptionsQuery query);

    Task<PortalScheduleRangeResponseDto> GetMeetingsForRangeAsync(
        string userId,
        bool includeStudentCourses,
        bool includeEmployeeCourses,
        PortalScheduleRangeQuery query);
}
