using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Services.Services;

public class PortalStudentMeetingService : IPortalStudentMeetingService
{
    private readonly IPortalStudentMeetingRepository _portalStudentMeetingRepository;

    public PortalStudentMeetingService(IPortalStudentMeetingRepository portalStudentMeetingRepository)
    {
        _portalStudentMeetingRepository = portalStudentMeetingRepository;
    }

    public Task<IList<MyEnrollmentCourseMeetingListItemDto>> GetMeetingsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int? deliveryId)
    {
        return _portalStudentMeetingRepository.GetMeetingsForStudentUserAsync(studentUserId, courseId, deliveryId);
    }

    public Task<IList<MyEnrollmentCourseMeetingListItemDto>> GetMeetingsForStudentScheduleAsync(
        IEnumerable<int> courseIds,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc)
    {
        return _portalStudentMeetingRepository.GetMeetingsForStudentScheduleAsync(
            courseIds,
            rangeStartUtc,
            rangeEndUtc);
    }

    public Task<MyEnrollmentCourseMeetingDetailDto?> GetMeetingDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int meetingId)
    {
        return _portalStudentMeetingRepository.GetMeetingDetailForStudentUserAsync(
            studentUserId,
            courseId,
            meetingId);
    }

    public Task<MyEnrollmentCourseAttendanceStatsDto> GetAttendanceStatsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int? deliveryId)
    {
        return _portalStudentMeetingRepository.GetAttendanceStatsForStudentUserAsync(
            studentUserId,
            courseId,
            deliveryId);
    }
}
