using Sklep.Models.DTO.PortalSchedule;

namespace Sklep.Interfaces.Services;

public interface IPortalScheduleService
{
    Task<PortalScheduleWeekResponseDto> GetMyWeekAsync(
        string userId,
        bool includeStudentCourses,
        bool includeEmployeeCourses,
        DateTime weekStartUtc);
}
