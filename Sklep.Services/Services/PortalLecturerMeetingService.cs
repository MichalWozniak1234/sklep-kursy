using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Services.Services;

public class PortalLecturerMeetingService : IPortalLecturerMeetingService
{
    private readonly IPortalLecturerMeetingRepository _portalLecturerMeetingRepository;

    public PortalLecturerMeetingService(IPortalLecturerMeetingRepository portalLecturerMeetingRepository)
    {
        _portalLecturerMeetingRepository = portalLecturerMeetingRepository;
    }

    public Task<IList<LecturerCourseMeetingListItemDto>> GetMeetingsForLecturerUserAsync(
        string userId,
        int courseId,
        int? deliveryId)
    {
        return _portalLecturerMeetingRepository.GetMeetingsForLecturerUserAsync(userId, courseId, deliveryId);
    }

    public Task<IList<LecturerCourseMeetingListItemDto>> GetMeetingsForLecturerScheduleAsync(
        IEnumerable<int> courseIds,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc)
    {
        return _portalLecturerMeetingRepository.GetMeetingsForLecturerScheduleAsync(
            courseIds,
            rangeStartUtc,
            rangeEndUtc);
    }

    public Task<LecturerCourseMeetingAttendanceSheetDto?> GetAttendanceSheetForLecturerUserAsync(
        string userId,
        int courseId,
        int meetingId)
    {
        return _portalLecturerMeetingRepository.GetAttendanceSheetForLecturerUserAsync(
            userId,
            courseId,
            meetingId);
    }

    public Task<LecturerCourseMeetingAttendanceSheetDto?> SaveAttendanceForLecturerUserAsync(
        string userId,
        int courseId,
        int meetingId,
        SaveLecturerMeetingAttendanceRequest request)
    {
        return _portalLecturerMeetingRepository.SaveAttendanceForLecturerUserAsync(
            userId,
            courseId,
            meetingId,
            request);
    }
}
