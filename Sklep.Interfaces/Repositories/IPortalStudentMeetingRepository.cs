using Sklep.Models.DTO.Enrollments;

namespace Sklep.Interfaces.Repositories;

public interface IPortalStudentMeetingRepository
{
    Task<bool> StudentHasAccessToCourseAsync(string studentUserId, int courseId);
    Task<IList<MyEnrollmentCourseMeetingListItemDto>> GetMeetingsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int? deliveryId);
    Task<IList<MyEnrollmentCourseMeetingListItemDto>> GetMeetingsForStudentScheduleAsync(
        IEnumerable<int> courseIds,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc);
    Task<MyEnrollmentCourseMeetingDetailDto?> GetMeetingDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int meetingId);
    Task<MyEnrollmentCourseAttendanceStatsDto> GetAttendanceStatsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int? deliveryId);
}
