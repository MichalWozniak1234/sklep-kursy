using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Interfaces.Repositories;

public interface IPortalLecturerMeetingRepository
{
    Task<bool> LecturerHasAccessToCourseAsync(string userId, int courseId);
    Task<IList<LecturerCourseMeetingListItemDto>> GetMeetingsForLecturerUserAsync(
        string userId,
        int courseId,
        int? deliveryId);
    Task<IList<LecturerCourseMeetingListItemDto>> GetMeetingsForLecturerScheduleAsync(
        IEnumerable<int> courseIds,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc);
    Task<LecturerCourseMeetingAttendanceSheetDto?> GetAttendanceSheetForLecturerUserAsync(
        string userId,
        int courseId,
        int meetingId);
    Task<LecturerCourseMeetingAttendanceSheetDto?> SaveAttendanceForLecturerUserAsync(
        string userId,
        int courseId,
        int meetingId,
        SaveLecturerMeetingAttendanceRequest request);
}
