using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Infrastructure.Repositories;

public class PortalStudentMeetingRepository : BaseRepository, IPortalStudentMeetingRepository
{
    private static readonly CourseMeetingStatus[] AttendanceRelevantMeetingStatuses =
    [
        CourseMeetingStatus.Scheduled,
        CourseMeetingStatus.Completed
    ];

    public PortalStudentMeetingRepository(SklepDbContext context) : base(context) { }

    public async Task<bool> StudentHasAccessToCourseAsync(string studentUserId, int courseId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return false;
        }

        var hasEnrollment = await Context.Enrollments
            .AsNoTracking()
            .AnyAsync(enrollment =>
                !enrollment.IsDeleted &&
                enrollment.CourseId == courseId &&
                studentContext.OwnerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed));

        if (hasEnrollment)
        {
            return true;
        }

        // Nie joinować Enrollment — na Perf (miliony CourseGroupMembers) JOIN robi full scan (~3s+).
        return await Context.CourseGroupMembers
            .AsNoTracking()
            .AnyAsync(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)));
    }

    public async Task<IList<MyEnrollmentCourseMeetingListItemDto>> GetMeetingsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int? deliveryId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return Array.Empty<MyEnrollmentCourseMeetingListItemDto>();
        }

        var courseGroupMemberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
        var attendanceByMeetingId = await GetAttendanceByMeetingIdAsync(courseGroupMemberId);

        var meetings = await Context.CourseMeetings
            .AsNoTracking()
            .Where(meeting =>
                !meeting.IsDeleted &&
                meeting.CourseId == courseId &&
                (deliveryId == null || meeting.CourseDeliveryId == deliveryId))
            .OrderBy(meeting => meeting.StartAt)
            .Select(meeting => new
            {
                meeting.Id,
                meeting.CourseId,
                meeting.CourseDeliveryId,
                FormName = meeting.CourseDelivery != null &&
                           meeting.CourseDelivery.CourseDeliveryForm != null
                    ? meeting.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                meeting.StartAt,
                meeting.EndAt,
                RoomName = meeting.Room != null ? meeting.Room.Name : string.Empty,
                LecturerFullName = meeting.Lecturer != null
                    ? $"{meeting.Lecturer.FirstName} {meeting.Lecturer.LastName}".Trim()
                    : string.Empty,
                meeting.Status,
                meeting.Topic
            })
            .ToListAsync();

        return meetings
            .Select(meeting =>
            {
                attendanceByMeetingId.TryGetValue(meeting.Id, out var attendance);

                return new MyEnrollmentCourseMeetingListItemDto
                {
                    Id = meeting.Id,
                    CourseId = meeting.CourseId,
                    CourseDeliveryId = meeting.CourseDeliveryId,
                    FormName = meeting.FormName,
                    StartAt = meeting.StartAt,
                    EndAt = meeting.EndAt,
                    RoomName = meeting.RoomName,
                    LecturerFullName = meeting.LecturerFullName,
                    MeetingStatus = (int)meeting.Status,
                    Topic = meeting.Topic,
                    MyAttendanceStatus = attendance is null ? null : (int?)attendance.Status,
                    MyAttendanceNotes = attendance?.Notes ?? string.Empty
                };
            })
            .ToList();
    }

    public async Task<IList<MyEnrollmentCourseMeetingListItemDto>> GetMeetingsForStudentScheduleAsync(
        IEnumerable<int> courseIds,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc)
    {
        var ids = courseIds.Distinct().ToList();
        if (ids.Count == 0 || rangeEndUtc <= rangeStartUtc)
        {
            return Array.Empty<MyEnrollmentCourseMeetingListItemDto>();
        }

        // Tylko tydzień: StartAt w [rangeStart, rangeEnd) — bez tego Perf ładuje całą historię spotkań.
        var meetings = await Context.CourseMeetings
            .AsNoTracking()
            .Where(meeting =>
                !meeting.IsDeleted &&
                ids.Contains(meeting.CourseId) &&
                meeting.StartAt >= rangeStartUtc &&
                meeting.StartAt < rangeEndUtc)
            .OrderBy(meeting => meeting.StartAt)
            .Select(meeting => new
            {
                meeting.Id,
                meeting.CourseId,
                meeting.CourseDeliveryId,
                FormName = meeting.CourseDelivery != null &&
                           meeting.CourseDelivery.CourseDeliveryForm != null
                    ? meeting.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                meeting.StartAt,
                meeting.EndAt,
                RoomName = meeting.Room != null ? meeting.Room.Name : string.Empty,
                LecturerFullName = meeting.Lecturer != null
                    ? $"{meeting.Lecturer.FirstName} {meeting.Lecturer.LastName}".Trim()
                    : string.Empty,
                meeting.Status,
                meeting.Topic
            })
            .ToListAsync();

        return meetings
            .Select(meeting => new MyEnrollmentCourseMeetingListItemDto
            {
                Id = meeting.Id,
                CourseId = meeting.CourseId,
                CourseDeliveryId = meeting.CourseDeliveryId,
                FormName = meeting.FormName,
                StartAt = meeting.StartAt,
                EndAt = meeting.EndAt,
                RoomName = meeting.RoomName,
                LecturerFullName = meeting.LecturerFullName,
                MeetingStatus = (int)meeting.Status,
                Topic = meeting.Topic
            })
            .ToList();
    }

    public async Task<MyEnrollmentCourseMeetingDetailDto?> GetMeetingDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int meetingId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return null;
        }

        var courseGroupMemberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
        var attendanceByMeetingId = await GetAttendanceByMeetingIdAsync(courseGroupMemberId);

        var meeting = await Context.CourseMeetings
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.Id == meetingId &&
                item.CourseId == courseId)
            .Select(item => new MyEnrollmentCourseMeetingDetailDto
            {
                Id = item.Id,
                CourseId = item.CourseId,
                CourseCode = item.Course != null ? item.Course.Code : string.Empty,
                CourseTitle = item.Course != null && item.Course.Subject != null
                    ? item.Course.Subject.Title
                    : string.Empty,
                CourseDeliveryId = item.CourseDeliveryId,
                FormName = item.CourseDelivery != null &&
                           item.CourseDelivery.CourseDeliveryForm != null
                    ? item.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                StartAt = item.StartAt,
                EndAt = item.EndAt,
                RoomName = item.Room != null ? item.Room.Name : string.Empty,
                LecturerFullName = item.Lecturer != null
                    ? $"{item.Lecturer.FirstName} {item.Lecturer.LastName}".Trim()
                    : string.Empty,
                DeliveryModeName = item.DeliveryMode != null ? item.DeliveryMode.Name : string.Empty,
                MeetingStatus = (int)item.Status,
                Topic = item.Topic,
                Notes = item.Notes
            })
            .FirstOrDefaultAsync();

        if (meeting is null)
        {
            return null;
        }

        if (attendanceByMeetingId.TryGetValue(meeting.Id, out var attendance))
        {
            meeting.MyAttendanceStatus = (int)attendance.Status;
            meeting.MyAttendanceNotes = attendance.Notes;
        }

        return meeting;
    }

    public async Task<MyEnrollmentCourseAttendanceStatsDto> GetAttendanceStatsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int? deliveryId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return new MyEnrollmentCourseAttendanceStatsDto();
        }

        var allMeetingsCount = await Context.CourseMeetings
            .AsNoTracking()
            .CountAsync(meeting =>
                !meeting.IsDeleted &&
                meeting.CourseId == courseId &&
                (deliveryId == null || meeting.CourseDeliveryId == deliveryId));

        var relevantMeetingsQuery = Context.CourseMeetings
            .AsNoTracking()
            .Where(meeting =>
                !meeting.IsDeleted &&
                meeting.CourseId == courseId &&
                AttendanceRelevantMeetingStatuses.Contains(meeting.Status) &&
                (deliveryId == null || meeting.CourseDeliveryId == deliveryId));

        var relevantMeetingsCount = await relevantMeetingsQuery.CountAsync();
        if (relevantMeetingsCount == 0)
        {
            return new MyEnrollmentCourseAttendanceStatsDto
            {
                MeetingsCount = allMeetingsCount
            };
        }

        var courseGroupMemberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
        if (courseGroupMemberId is null)
        {
            return new MyEnrollmentCourseAttendanceStatsDto
            {
                MeetingsCount = allMeetingsCount,
                UnmarkedCount = relevantMeetingsCount
            };
        }

        var attendanceCounts = await (
            from meeting in relevantMeetingsQuery
            join attendance in Context.CourseMeetingAttendances.AsNoTracking()
                    .Where(item =>
                        !item.IsDeleted &&
                        item.CourseGroupMemberId == courseGroupMemberId.Value)
                on meeting.Id equals attendance.CourseMeetingId
            group attendance by attendance.Status
            into grouped
            select new
            {
                Status = grouped.Key,
                Count = grouped.Count()
            })
            .ToListAsync();

        var presentCount = attendanceCounts
            .Where(item => item.Status == AttendanceStatus.Present)
            .Select(item => item.Count)
            .FirstOrDefault();
        var absenceCount = attendanceCounts
            .Where(item => item.Status == AttendanceStatus.Absent)
            .Select(item => item.Count)
            .FirstOrDefault();
        var excusedCount = attendanceCounts
            .Where(item => item.Status == AttendanceStatus.Excused)
            .Select(item => item.Count)
            .FirstOrDefault();
        var markedCount = presentCount + absenceCount + excusedCount;

        return new MyEnrollmentCourseAttendanceStatsDto
        {
            MeetingsCount = allMeetingsCount,
            PresentCount = presentCount,
            AbsenceCount = absenceCount,
            ExcusedCount = excusedCount,
            UnmarkedCount = Math.Max(0, relevantMeetingsCount - markedCount)
        };
    }

    private async Task<int?> GetCourseGroupMemberIdAsync(string studentUserId, int courseId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return null;
        }

        // Nie joinować Enrollment — na Perf (miliony CourseGroupMembers) JOIN robi full scan (~3s+).
        return await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .OrderByDescending(member => member.EnrollmentId != null)
            .Select(member => (int?)member.Id)
            .FirstOrDefaultAsync();
    }

    private async Task<Dictionary<int, AttendanceProjection>> GetAttendanceByMeetingIdAsync(int? courseGroupMemberId)
    {
        if (courseGroupMemberId is null)
        {
            return new Dictionary<int, AttendanceProjection>();
        }

        var attendances = await Context.CourseMeetingAttendances
            .AsNoTracking()
            .Where(attendance =>
                !attendance.IsDeleted &&
                attendance.CourseGroupMemberId == courseGroupMemberId.Value)
            .Select(attendance => new AttendanceProjection
            {
                CourseMeetingId = attendance.CourseMeetingId,
                Status = attendance.Status,
                Notes = attendance.Notes
            })
            .ToListAsync();

        return attendances.ToDictionary(attendance => attendance.CourseMeetingId);
    }

    private async Task<StudentPortalContext?> GetStudentPortalContextAsync(string studentUserId)
    {
        var studentProfile = await Context.StudentProfiles
            .AsNoTracking()
            .Where(profile =>
                !profile.IsDeleted &&
                (profile.UserId == studentUserId || profile.PortalCustomerUserId == studentUserId))
            .Select(profile => new
            {
                profile.Id,
                profile.UserId,
                profile.PortalCustomerUserId
            })
            .FirstOrDefaultAsync();

        if (studentProfile is null)
        {
            return null;
        }

        return new StudentPortalContext
        {
            StudentProfileId = studentProfile.Id,
            OwnerUserIds = new[] { studentProfile.UserId, studentProfile.PortalCustomerUserId }
                .Where(userId => !string.IsNullOrWhiteSpace(userId))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList()
        };
    }

    private sealed class StudentPortalContext
    {
        public int StudentProfileId { get; init; }
        public IList<string> OwnerUserIds { get; init; } = Array.Empty<string>();
    }

    private sealed class AttendanceProjection
    {
        public int CourseMeetingId { get; set; }
        public AttendanceStatus Status { get; set; }
        public string Notes { get; set; } = string.Empty;
    }
}
