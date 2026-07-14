using Microsoft.Extensions.Logging;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.PortalSchedule;

namespace Sklep.Services.Services;

public class PortalScheduleService : IPortalScheduleService
{
    private const int MeetingStatusScheduled = 0;
    private const int MeetingStatusCancelled = 1;
    private const int MeetingStatusCompleted = 2;
    private const int MeetingStatusRescheduled = 3;

    private readonly IPortalMyCoursesService _portalMyCoursesService;
    private readonly IPortalLecturerCoursesService _portalLecturerCoursesService;
    private readonly IPortalStudentMeetingService _portalStudentMeetingService;
    private readonly IPortalLecturerMeetingService _portalLecturerMeetingService;
    private readonly ILogger<PortalScheduleService> _logger;

    public PortalScheduleService(
        IPortalMyCoursesService portalMyCoursesService,
        IPortalLecturerCoursesService portalLecturerCoursesService,
        IPortalStudentMeetingService portalStudentMeetingService,
        IPortalLecturerMeetingService portalLecturerMeetingService,
        ILogger<PortalScheduleService> logger)
    {
        _portalMyCoursesService = portalMyCoursesService;
        _portalLecturerCoursesService = portalLecturerCoursesService;
        _portalStudentMeetingService = portalStudentMeetingService;
        _portalLecturerMeetingService = portalLecturerMeetingService;
        _logger = logger;
    }

    public async Task<PortalScheduleWeekResponseDto> GetMyWeekAsync(
        string userId,
        bool includeStudentCourses,
        bool includeEmployeeCourses,
        DateTime weekStartUtc)
    {
        var normalizedWeekStartUtc = weekStartUtc.Kind == DateTimeKind.Utc
            ? weekStartUtc
            : weekStartUtc.ToUniversalTime();
        var normalizedWeekEndUtc = normalizedWeekStartUtc.AddDays(7);

        var studentItemsTask = includeStudentCourses
            ? LoadStudentItemsSafeAsync(userId)
            : Task.FromResult<IList<PortalScheduleMeetingItemDto>>(Array.Empty<PortalScheduleMeetingItemDto>());
        var employeeItemsTask = includeEmployeeCourses
            ? LoadEmployeeItemsSafeAsync(userId)
            : Task.FromResult<IList<PortalScheduleMeetingItemDto>>(Array.Empty<PortalScheduleMeetingItemDto>());

        await Task.WhenAll(studentItemsTask, employeeItemsTask);

        var items = studentItemsTask.Result
            .Concat(employeeItemsTask.Result)
            .ToList();

        var deduplicatedItems = items
            .GroupBy(item => item.Id)
            .Select(MergeMeetingGroup)
            .OrderBy(item => item.StartAt)
            .ThenBy(item => item.CourseTitle)
            .ThenBy(item => item.CourseDeliveryFormName)
            .ToList();

        return new PortalScheduleWeekResponseDto
        {
            WeekStartUtc = normalizedWeekStartUtc,
            WeekEndUtc = normalizedWeekEndUtc,
            Items = deduplicatedItems
        };
    }

    private async Task<IList<PortalScheduleMeetingItemDto>> LoadStudentItemsSafeAsync(
        string userId)
    {
        try
        {
            var courses = await _portalMyCoursesService.GetMyCoursesForStudentUserAsync(userId);
            var items = await Task.WhenAll(
                courses.Select(async course =>
                {
                    try
                    {
                        var meetings = await _portalStudentMeetingService.GetMeetingsForStudentUserAsync(
                            userId,
                            course.CourseId,
                            null);

                        return meetings.Select(meeting => BuildStudentMeetingItem(meeting, course)).ToList();
                    }
                    catch (Exception exception)
                    {
                        _logger.LogWarning(
                            exception,
                            "Nie udało się wczytać harmonogramu studenckiego dla kursu {CourseId} użytkownika {UserId}.",
                            course.CourseId,
                            userId);
                        return new List<PortalScheduleMeetingItemDto>();
                    }
                }));

            return items.SelectMany(item => item).ToList();
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Nie udało się wczytać harmonogramu studenckiego użytkownika {UserId}.",
                userId);
            return new List<PortalScheduleMeetingItemDto>();
        }
    }

    private async Task<IList<PortalScheduleMeetingItemDto>> LoadEmployeeItemsSafeAsync(
        string userId)
    {
        try
        {
            var courses = await _portalLecturerCoursesService.GetMyCoursesForLecturerUserAsync(userId);
            var items = await Task.WhenAll(
                courses.Select(async course =>
                {
                    try
                    {
                        var meetings = await _portalLecturerMeetingService.GetMeetingsForLecturerUserAsync(
                            userId,
                            course.CourseId,
                            null);

                        return meetings.Select(meeting => BuildEmployeeMeetingItem(meeting, course)).ToList();
                    }
                    catch (Exception exception)
                    {
                        _logger.LogWarning(
                            exception,
                            "Nie udało się wczytać harmonogramu pracownika dla kursu {CourseId} użytkownika {UserId}.",
                            course.CourseId,
                            userId);
                        return new List<PortalScheduleMeetingItemDto>();
                    }
                }));

            return items.SelectMany(item => item).ToList();
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Nie udało się wczytać harmonogramu pracownika użytkownika {UserId}.",
                userId);
            return new List<PortalScheduleMeetingItemDto>();
        }
    }

    private static PortalScheduleMeetingItemDto BuildStudentMeetingItem(
        Sklep.Models.DTO.Enrollments.MyEnrollmentCourseMeetingListItemDto meeting,
        Sklep.Models.DTO.Enrollments.MyEnrollmentCourseListItemDto course)
    {
        return new PortalScheduleMeetingItemDto
            {
            Id = meeting.Id,
            CourseId = course.CourseId,
            CourseCode = course.Code,
            CourseTitle = course.Title,
            CourseDeliveryId = meeting.CourseDeliveryId,
            CourseDeliveryFormName = meeting.FormName,
            StartAt = meeting.StartAt,
            EndAt = meeting.EndAt,
            RoomName = meeting.RoomName,
            LecturerFullName = meeting.LecturerFullName,
            Status = meeting.MeetingStatus,
            StatusLabel = GetStatusLabel(meeting.MeetingStatus),
            Topic = meeting.Topic,
            SourceKinds = ["Student"]
        };
    }

    private static PortalScheduleMeetingItemDto BuildEmployeeMeetingItem(
        Sklep.Models.DTO.LecturerCourses.LecturerCourseMeetingListItemDto meeting,
        Sklep.Models.DTO.LecturerCourses.MyLecturerCourseListItemDto course)
    {
        return new PortalScheduleMeetingItemDto
        {
            Id = meeting.Id,
            CourseId = course.CourseId,
            CourseCode = course.Code,
            CourseTitle = course.Title,
            CourseDeliveryId = meeting.CourseDeliveryId,
            CourseDeliveryFormName = meeting.FormName,
            StartAt = meeting.StartAt,
            EndAt = meeting.EndAt,
            RoomName = meeting.RoomName,
            LecturerFullName = meeting.LecturerFullName,
            Status = meeting.Status,
            StatusLabel = GetStatusLabel(meeting.Status),
            Topic = meeting.Topic,
            SourceKinds = ["Employee"]
        };
    }

    private static PortalScheduleMeetingItemDto MergeMeetingGroup(IGrouping<int, PortalScheduleMeetingItemDto> group)
    {
        var first = group.OrderBy(item => item.StartAt).First();
        first.SourceKinds = group
            .SelectMany(item => item.SourceKinds)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        return first;
    }

    private static string GetStatusLabel(int status)
    {
        return status switch
        {
            MeetingStatusScheduled => "Zaplanowane",
            MeetingStatusCancelled => "Odwołane",
            MeetingStatusCompleted => "Zakończone",
            MeetingStatusRescheduled => "Przełożone",
            _ => "Nieznany status"
        };
    }
}
