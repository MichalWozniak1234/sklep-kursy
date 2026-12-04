using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Infrastructure.Repositories;

public class PortalLecturerMeetingRepository : BaseRepository, IPortalLecturerMeetingRepository
{
    private static readonly CourseStatus[] ExcludedCourseStatuses =
    [
        CourseStatus.Draft,
        CourseStatus.Cancelled,
        CourseStatus.Archived
    ];

    public PortalLecturerMeetingRepository(SklepDbContext context) : base(context) { }

    public async Task<bool> LecturerHasAccessToCourseAsync(string userId, int courseId)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return false;
        }

        return await Context.Courses
            .AsNoTracking()
            .AnyAsync(course =>
                !course.IsDeleted &&
                course.Id == courseId &&
                !ExcludedCourseStatuses.Contains(course.Status) &&
                (course.MainLecturerId == lecturerId ||
                 course.Deliveries.Any(delivery =>
                     !delivery.IsDeleted &&
                     delivery.Lecturers.Any(lecturer =>
                         !lecturer.IsDeleted &&
                         lecturer.LecturerId == lecturerId))));
    }

    public async Task<IList<LecturerCourseMeetingListItemDto>> GetMeetingsForLecturerUserAsync(
        string userId,
        int courseId,
        int? deliveryId)
    {
        if (!await LecturerHasAccessToCourseAsync(userId, courseId))
        {
            return Array.Empty<LecturerCourseMeetingListItemDto>();
        }

        var totalStudents = await GetActiveMemberCountForCourseAsync(courseId);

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
                meeting.Topic,
                AttendanceRecordedCount = meeting.Attendances.Count(attendance => !attendance.IsDeleted),
                PresentCount = meeting.Attendances.Count(attendance =>
                    !attendance.IsDeleted &&
                    attendance.Status == AttendanceStatus.Present),
                AbsentCount = meeting.Attendances.Count(attendance =>
                    !attendance.IsDeleted &&
                    attendance.Status == AttendanceStatus.Absent),
                ExcusedCount = meeting.Attendances.Count(attendance =>
                    !attendance.IsDeleted &&
                    attendance.Status == AttendanceStatus.Excused)
            })
            .ToListAsync();

        return meetings
            .Select(meeting => new LecturerCourseMeetingListItemDto
            {
                Id = meeting.Id,
                CourseId = meeting.CourseId,
                CourseDeliveryId = meeting.CourseDeliveryId,
                FormName = meeting.FormName,
                StartAt = meeting.StartAt,
                EndAt = meeting.EndAt,
                RoomName = meeting.RoomName,
                LecturerFullName = meeting.LecturerFullName,
                Status = (int)meeting.Status,
                Topic = meeting.Topic,
                AttendanceRecordedCount = meeting.AttendanceRecordedCount,
                AttendanceTotalCount = totalStudents,
                PresentCount = meeting.PresentCount,
                AbsentCount = meeting.AbsentCount,
                ExcusedCount = meeting.ExcusedCount,
                CanEditAttendance = CanEditAttendance(meeting.Status)
            })
            .ToList();
    }

    public async Task<IList<LecturerCourseMeetingListItemDto>> GetMeetingsForLecturerScheduleAsync(
        IEnumerable<int> courseIds,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc)
    {
        var ids = courseIds.Distinct().ToList();
        if (ids.Count == 0 || rangeEndUtc <= rangeStartUtc)
        {
            return Array.Empty<LecturerCourseMeetingListItemDto>();
        }

        // Lekka lista tygodnia: bez Countów obecności (to zabijało Perf przy N kursach × M spotkań).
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
            .Select(meeting => new LecturerCourseMeetingListItemDto
            {
                Id = meeting.Id,
                CourseId = meeting.CourseId,
                CourseDeliveryId = meeting.CourseDeliveryId,
                FormName = meeting.FormName,
                StartAt = meeting.StartAt,
                EndAt = meeting.EndAt,
                RoomName = meeting.RoomName,
                LecturerFullName = meeting.LecturerFullName,
                Status = (int)meeting.Status,
                Topic = meeting.Topic,
                CanEditAttendance = CanEditAttendance(meeting.Status)
            })
            .ToList();
    }

    public async Task<LecturerCourseMeetingAttendanceSheetDto?> GetAttendanceSheetForLecturerUserAsync(
        string userId,
        int courseId,
        int meetingId)
    {
        if (!await LecturerHasAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var meeting = await GetMeetingDetailAsync(courseId, meetingId);
        if (meeting is null)
        {
            return null;
        }

        var rows = await BuildAttendanceRowsAsync(courseId, meetingId);
        return new LecturerCourseMeetingAttendanceSheetDto
        {
            Meeting = meeting,
            Rows = rows,
            Summary = BuildSummary(rows)
        };
    }

    public async Task<LecturerCourseMeetingAttendanceSheetDto?> SaveAttendanceForLecturerUserAsync(
        string userId,
        int courseId,
        int meetingId,
        SaveLecturerMeetingAttendanceRequest request)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null || !await LecturerHasAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var meeting = await Context.CourseMeetings
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == meetingId &&
                item.CourseId == courseId);

        if (meeting is null)
        {
            return null;
        }

        if (!CanEditAttendance(meeting.Status))
        {
            throw new InvalidOperationException("Nie można zapisać obecności dla tego spotkania.");
        }

        var validMemberIds = await GetActiveMemberIdsForCourseAsync(courseId);
        var requestedRows = request.Rows
            .Where(row => validMemberIds.Contains(row.CourseGroupMemberId))
            .GroupBy(row => row.CourseGroupMemberId)
            .Select(group => group.Last())
            .ToList();

        var existingAttendances = await Context.CourseMeetingAttendances
            .Where(attendance =>
                !attendance.IsDeleted &&
                attendance.CourseMeetingId == meetingId)
            .ToListAsync();

        var now = DateTime.UtcNow;

        foreach (var row in requestedRows)
        {
            var existing = existingAttendances
                .FirstOrDefault(attendance => attendance.CourseGroupMemberId == row.CourseGroupMemberId);

            if (row.Status is null)
            {
                if (existing is not null)
                {
                    existing.IsDeleted = true;
                    existing.DeleteDatetimeAt = now;
                    existing.DeletedByUserId = userId;
                }

                continue;
            }

            if (!Enum.IsDefined(typeof(AttendanceStatus), row.Status.Value))
            {
                throw new InvalidOperationException("Nieprawidłowy status obecności.");
            }

            var status = (AttendanceStatus)row.Status.Value;

            if (existing is null)
            {
                Context.CourseMeetingAttendances.Add(new CourseMeetingAttendance
                {
                    CourseMeetingId = meetingId,
                    CourseGroupMemberId = row.CourseGroupMemberId,
                    Status = status,
                    Notes = row.Notes?.Trim() ?? string.Empty,
                    RecordedByLecturerId = lecturerId.Value,
                    RecordedAt = now,
                    CreatedByUserId = userId
                });
                continue;
            }

            existing.Status = status;
            existing.Notes = row.Notes?.Trim() ?? string.Empty;
            existing.RecordedByLecturerId = lecturerId.Value;
            existing.RecordedAt = now;
            existing.EditedByUserId = userId;
            existing.EditDatetimeAt = now;
        }

        await Context.SaveChangesAsync();

        return await GetAttendanceSheetForLecturerUserAsync(userId, courseId, meetingId);
    }

    private async Task<LecturerCourseMeetingDetailDto?> GetMeetingDetailAsync(int courseId, int meetingId)
    {
        return await Context.CourseMeetings
            .AsNoTracking()
            .Where(meeting =>
                !meeting.IsDeleted &&
                meeting.Id == meetingId &&
                meeting.CourseId == courseId)
            .Select(meeting => new LecturerCourseMeetingDetailDto
            {
                Id = meeting.Id,
                CourseId = meeting.CourseId,
                CourseCode = meeting.Course != null ? meeting.Course.Code : string.Empty,
                CourseTitle = meeting.Course != null && meeting.Course.Subject != null
                    ? meeting.Course.Subject.Title
                    : string.Empty,
                CourseDeliveryId = meeting.CourseDeliveryId,
                FormName = meeting.CourseDelivery != null &&
                           meeting.CourseDelivery.CourseDeliveryForm != null
                    ? meeting.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                StartAt = meeting.StartAt,
                EndAt = meeting.EndAt,
                RoomName = meeting.Room != null ? meeting.Room.Name : string.Empty,
                LecturerFullName = meeting.Lecturer != null
                    ? $"{meeting.Lecturer.FirstName} {meeting.Lecturer.LastName}".Trim()
                    : string.Empty,
                DeliveryModeName = meeting.DeliveryMode != null ? meeting.DeliveryMode.Name : string.Empty,
                Status = (int)meeting.Status,
                Topic = meeting.Topic,
                Notes = meeting.Notes,
                CanEditAttendance = meeting.Status == CourseMeetingStatus.Scheduled ||
                                    meeting.Status == CourseMeetingStatus.Completed
            })
            .FirstOrDefaultAsync();
    }

    private async Task<IList<LecturerCourseMeetingAttendanceRowDto>> BuildAttendanceRowsAsync(
        int courseId,
        int meetingId)
    {
        var members = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId)
            .OrderBy(member => member.CourseGroup!.Name)
            .ThenBy(member => member.StudentProfile != null ? member.StudentProfile.LastName : string.Empty)
            .ThenBy(member => member.StudentProfile != null ? member.StudentProfile.FirstName : string.Empty)
            .Select(member => new
            {
                member.Id,
                CourseGroupName = member.CourseGroup != null ? member.CourseGroup.Name : string.Empty,
                StudentFirstName = member.StudentProfile != null
                    ? member.StudentProfile.FirstName
                    : member.User != null && member.User.StudentProfile != null
                        ? member.User.StudentProfile.FirstName
                        : string.Empty,
                StudentLastName = member.StudentProfile != null
                    ? member.StudentProfile.LastName
                    : member.User != null && member.User.StudentProfile != null
                        ? member.User.StudentProfile.LastName
                        : string.Empty,
                InstitutionalEmail = member.StudentProfile != null
                    ? member.StudentProfile.InstitutionalEmail
                    : member.User != null && member.User.StudentProfile != null
                        ? member.User.StudentProfile.InstitutionalEmail
                        : string.Empty
            })
            .ToListAsync();

        var attendanceByMemberId = await Context.CourseMeetingAttendances
            .AsNoTracking()
            .Where(attendance =>
                !attendance.IsDeleted &&
                attendance.CourseMeetingId == meetingId)
            .ToDictionaryAsync(
                attendance => attendance.CourseGroupMemberId,
                attendance => attendance);

        return members
            .Select(member =>
            {
                attendanceByMemberId.TryGetValue(member.Id, out var attendance);

                return new LecturerCourseMeetingAttendanceRowDto
                {
                    CourseGroupMemberId = member.Id,
                    StudentFullName = $"{member.StudentFirstName} {member.StudentLastName}".Trim(),
                    InstitutionalEmail = member.InstitutionalEmail,
                    CourseGroupName = member.CourseGroupName,
                    Status = attendance is null ? null : (int?)attendance.Status,
                    Notes = attendance?.Notes ?? string.Empty
                };
            })
            .ToList();
    }

    private static LecturerCourseMeetingAttendanceSummaryDto BuildSummary(
        IList<LecturerCourseMeetingAttendanceRowDto> rows)
    {
        var recordedRows = rows.Where(row => row.Status is not null).ToList();

        return new LecturerCourseMeetingAttendanceSummaryDto
        {
            TotalStudents = rows.Count,
            RecordedCount = recordedRows.Count,
            PresentCount = recordedRows.Count(row => row.Status == (int)AttendanceStatus.Present),
            AbsentCount = recordedRows.Count(row => row.Status == (int)AttendanceStatus.Absent),
            ExcusedCount = recordedRows.Count(row => row.Status == (int)AttendanceStatus.Excused),
            UnmarkedCount = rows.Count(row => row.Status is null)
        };
    }

    private async Task<int> GetActiveMemberCountForCourseAsync(int courseId)
    {
        return await Context.CourseGroupMembers
            .AsNoTracking()
            .CountAsync(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId);
    }

    private async Task<HashSet<int>> GetActiveMemberIdsForCourseAsync(int courseId)
    {
        var memberIds = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId)
            .Select(member => member.Id)
            .ToListAsync();

        return memberIds.ToHashSet();
    }

    private async Task<int?> GetLecturerIdByUserIdAsync(string userId)
    {
        return await Context.Workers
            .AsNoTracking()
            .Where(worker =>
                !worker.IsDeleted &&
                worker.UserId == userId &&
                worker.LecturerProfile != null &&
                !worker.LecturerProfile.IsDeleted)
            .Select(worker => (int?)worker.LecturerProfile!.Id)
            .FirstOrDefaultAsync();
    }

    private static bool CanEditAttendance(CourseMeetingStatus status)
    {
        return status is CourseMeetingStatus.Scheduled or CourseMeetingStatus.Completed;
    }
}
