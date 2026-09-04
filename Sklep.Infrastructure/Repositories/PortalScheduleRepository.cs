using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.DTO.PortalSchedule;
using Sklep.Models.Paging;
using Sklep.Models.Requests.PortalSchedule;

namespace Sklep.Infrastructure.Repositories;

public class PortalScheduleRepository : BaseRepository, IPortalScheduleRepository
{
    private static readonly CourseStatus[] ExcludedCourseStatuses =
    [
        CourseStatus.Draft,
        CourseStatus.Cancelled,
        CourseStatus.Archived
    ];

    public PortalScheduleRepository(SklepDbContext context) : base(context) { }

    public async Task<PortalScheduleSemestersResponseDto> GetSemestersAsync()
    {
        var now = DateTime.UtcNow;
        var semesters = await Context.Semesters
            .AsNoTracking()
            .Where(semester => !semester.IsDeleted)
            .OrderByDescending(semester => semester.StartDate)
            .Select(semester => new MyAcademicSemesterListItemDto
            {
                Id = semester.Id,
                Name = semester.Name,
                Type = (int)semester.Type,
                AcademicYearStart = semester.AcademicYearStart,
                AcademicYearEnd = semester.AcademicYearEnd,
                StartDate = semester.StartDate,
                EndDate = semester.EndDate,
                IsCurrent = semester.StartDate <= now && semester.EndDate >= now
            })
            .ToListAsync();

        return new PortalScheduleSemestersResponseDto
        {
            Semesters = semesters,
            DefaultSemesterId = AcademicSemesterDefaults.ResolveDefaultId(semesters, now)
        };
    }

    public async Task<PagedResult<PortalScheduleFilterOptionDto>> GetFilterOptionsAsync(
        PortalScheduleFilterOptionsQuery query)
    {
        query.Normalize();
        if (query.SemesterId <= 0)
        {
            return PagedResult<PortalScheduleFilterOptionDto>.Create([], query.Page, query.PageSize, 0);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        var kind = (query.Kind ?? "lecturers").Trim().ToLowerInvariant();

        return kind switch
        {
            "rooms" => await GetRoomFilterOptionsAsync(query.SemesterId, search, query),
            "groups" => await GetGroupFilterOptionsAsync(query.SemesterId, search, query),
            _ => await GetLecturerFilterOptionsAsync(query.SemesterId, search, query)
        };
    }

    public async Task<PortalScheduleRangeResponseDto> GetMeetingsForRangeAsync(
        string userId,
        bool includeStudentCourses,
        bool includeEmployeeCourses,
        PortalScheduleRangeQuery query)
    {
        query.Normalize();

        var semester = await Context.Semesters
            .AsNoTracking()
            .Where(item => !item.IsDeleted && item.Id == query.SemesterId)
            .Select(item => new
            {
                item.Id,
                item.Name,
                item.StartDate,
                item.EndDate
            })
            .FirstOrDefaultAsync();

        if (semester is null)
        {
            throw new InvalidOperationException("Wybrany semestr nie istnieje.");
        }

        var rangeStartUtc = EnsureUtc(semester.StartDate);
        var rangeEndExclusiveUtc = EnsureUtc(semester.EndDate).Date.AddDays(1);

        var scope = (query.Scope ?? "my").Trim().ToLowerInvariant();
        IQueryable<Data.Data.Sklep.CourseMeeting> meetingsQuery = Context.CourseMeetings
            .AsNoTracking()
            .Where(meeting =>
                !meeting.IsDeleted &&
                meeting.Course != null &&
                !meeting.Course.IsDeleted &&
                meeting.Course.SemesterId == semester.Id &&
                meeting.StartAt >= rangeStartUtc &&
                meeting.StartAt < rangeEndExclusiveUtc);

        HashSet<int>? studentCourseIds = null;
        HashSet<int>? employeeCourseIds = null;

        if (scope == "my")
        {
            if (includeStudentCourses)
            {
                studentCourseIds = await LoadStudentCourseIdsAsync(userId, semester.Id);
            }

            if (includeEmployeeCourses)
            {
                employeeCourseIds = await LoadEmployeeCourseIdsAsync(userId, semester.Id);
            }

            var myCourseIds = new HashSet<int>();
            if (studentCourseIds is not null)
            {
                myCourseIds.UnionWith(studentCourseIds);
            }

            if (employeeCourseIds is not null)
            {
                myCourseIds.UnionWith(employeeCourseIds);
            }

            if (myCourseIds.Count == 0)
            {
                return EmptyRange(semester.Id, semester.Name, rangeStartUtc, rangeEndExclusiveUtc);
            }

            meetingsQuery = meetingsQuery.Where(meeting => myCourseIds.Contains(meeting.CourseId));
        }
        else if (scope == "lecturer")
        {
            if (query.LecturerId is not int lecturerId || lecturerId <= 0)
            {
                throw new InvalidOperationException("Wybierz wykładowcę.");
            }

            meetingsQuery = meetingsQuery.Where(meeting => meeting.LecturerId == lecturerId);
        }
        else if (scope == "room")
        {
            if (query.RoomId is not int roomId || roomId <= 0)
            {
                throw new InvalidOperationException("Wybierz salę.");
            }

            meetingsQuery = meetingsQuery.Where(meeting => meeting.RoomId == roomId);
        }
        else if (scope == "group")
        {
            if (query.StudentGroupId is not int groupId || groupId <= 0)
            {
                throw new InvalidOperationException("Wybierz grupę.");
            }

            var courseIds = await Context.CourseGroupStudentGroups
                .AsNoTracking()
                .Where(link =>
                    !link.IsDeleted &&
                    link.StudentGroupId == groupId &&
                    link.CourseGroup != null &&
                    !link.CourseGroup.IsDeleted &&
                    link.CourseGroup.IsActive &&
                    link.CourseGroup.Course != null &&
                    !link.CourseGroup.Course.IsDeleted &&
                    link.CourseGroup.Course.SemesterId == semester.Id)
                .Select(link => link.CourseGroup!.CourseId)
                .Distinct()
                .ToListAsync();

            if (courseIds.Count == 0)
            {
                return EmptyRange(semester.Id, semester.Name, rangeStartUtc, rangeEndExclusiveUtc);
            }

            meetingsQuery = meetingsQuery.Where(meeting => courseIds.Contains(meeting.CourseId));
        }
        else
        {
            throw new InvalidOperationException("Nieobsługiwany zakres harmonogramu.");
        }

        var rows = await meetingsQuery
            .OrderBy(meeting => meeting.StartAt)
            .Select(meeting => new
            {
                meeting.Id,
                meeting.CourseId,
                CourseCode = meeting.Course != null ? meeting.Course.Code : string.Empty,
                CourseTitle = meeting.Course != null && meeting.Course.Subject != null
                    ? meeting.Course.Subject.Title
                    : string.Empty,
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

        var items = rows
            .Select(meeting =>
            {
                var sourceKinds = new List<string>();
                if (scope == "my")
                {
                    if (studentCourseIds?.Contains(meeting.CourseId) == true)
                    {
                        sourceKinds.Add("Student");
                    }

                    if (employeeCourseIds?.Contains(meeting.CourseId) == true)
                    {
                        sourceKinds.Add("Employee");
                    }
                }

                return new PortalScheduleMeetingItemDto
                {
                    Id = meeting.Id,
                    CourseId = meeting.CourseId,
                    CourseCode = meeting.CourseCode,
                    CourseTitle = meeting.CourseTitle,
                    CourseDeliveryId = meeting.CourseDeliveryId,
                    CourseDeliveryFormName = meeting.FormName,
                    StartAt = meeting.StartAt,
                    EndAt = meeting.EndAt,
                    RoomName = meeting.RoomName,
                    LecturerFullName = meeting.LecturerFullName,
                    Status = (int)meeting.Status,
                    StatusLabel = GetStatusLabel(meeting.Status),
                    Topic = meeting.Topic,
                    SourceKinds = sourceKinds
                };
            })
            .ToList();

        return new PortalScheduleRangeResponseDto
        {
            SemesterId = semester.Id,
            SemesterName = semester.Name,
            RangeStartUtc = rangeStartUtc,
            RangeEndUtc = rangeEndExclusiveUtc,
            Items = items
        };
    }

    private async Task<PagedResult<PortalScheduleFilterOptionDto>> GetLecturerFilterOptionsAsync(
        int semesterId,
        string search,
        PagedQuery query)
    {
        // Lista z Lecturers — Distinct po CourseMeetings na Perf jest zbyt drogie.
        _ = semesterId;
        var lecturers = Context.Lecturers
            .AsNoTracking()
            .Where(lecturer => !lecturer.IsDeleted);

        if (search.Length >= 2)
        {
            lecturers = lecturers.Where(lecturer =>
                lecturer.LastName.StartsWith(search) ||
                lecturer.FirstName.StartsWith(search));
        }

        var totalCount = await lecturers.CountAsync();
        var items = await lecturers
            .OrderBy(lecturer => lecturer.LastName)
            .ThenBy(lecturer => lecturer.FirstName)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(lecturer => new PortalScheduleFilterOptionDto
            {
                Id = lecturer.Id,
                Label = (lecturer.FirstName + " " + lecturer.LastName).Trim(),
                Meta = lecturer.LecturerTitle != null ? lecturer.LecturerTitle.Name : string.Empty
            })
            .ToListAsync();

        return PagedResult<PortalScheduleFilterOptionDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private async Task<PagedResult<PortalScheduleFilterOptionDto>> GetRoomFilterOptionsAsync(
        int semesterId,
        string search,
        PagedQuery query)
    {
        // Lista z Rooms — Distinct/EXISTS po CourseMeetings na Perf jest zbyt drogie.
        _ = semesterId;
        var rooms = Context.Rooms
            .AsNoTracking()
            .Where(room => !room.IsDeleted && room.IsActive);

        if (search.Length >= 2)
        {
            rooms = rooms.Where(room => room.Name.Contains(search));
        }

        var totalCount = await rooms.CountAsync();
        var items = await rooms
            .OrderBy(room => room.SortOrder)
            .ThenBy(room => room.Name)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(room => new PortalScheduleFilterOptionDto
            {
                Id = room.Id,
                Label = room.Name,
                Meta = room.Capacity > 0 ? $"Miejsc: {room.Capacity}" : string.Empty
            })
            .ToListAsync();

        return PagedResult<PortalScheduleFilterOptionDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private async Task<PagedResult<PortalScheduleFilterOptionDto>> GetGroupFilterOptionsAsync(
        int semesterId,
        string search,
        PagedQuery query)
    {
        var groups = Context.CourseGroupStudentGroups
            .AsNoTracking()
            .Where(link =>
                !link.IsDeleted &&
                link.CourseGroup != null &&
                !link.CourseGroup.IsDeleted &&
                link.CourseGroup.IsActive &&
                link.CourseGroup.Course != null &&
                !link.CourseGroup.Course.IsDeleted &&
                link.CourseGroup.Course.SemesterId == semesterId &&
                link.StudentGroup != null &&
                !link.StudentGroup.IsDeleted)
            .Select(link => link.StudentGroup!)
            .Distinct();

        if (search.Length >= 2)
        {
            groups = groups.Where(group =>
                group.Code.Contains(search) ||
                group.Name.Contains(search));
        }

        var totalCount = await groups.CountAsync();
        var items = await groups
            .OrderBy(group => group.Code)
            .ThenBy(group => group.Name)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(group => new PortalScheduleFilterOptionDto
            {
                Id = group.Id,
                Label = string.IsNullOrWhiteSpace(group.Code)
                    ? group.Name
                    : group.Code + " — " + group.Name,
                Meta = group.Name
            })
            .ToListAsync();

        return PagedResult<PortalScheduleFilterOptionDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private async Task<HashSet<int>> LoadStudentCourseIdsAsync(string userId, int semesterId)
    {
        var studentProfile = await Context.StudentProfiles
            .AsNoTracking()
            .Where(profile =>
                !profile.IsDeleted &&
                (profile.UserId == userId || profile.PortalCustomerUserId == userId))
            .Select(profile => new
            {
                profile.Id,
                profile.UserId,
                profile.PortalCustomerUserId
            })
            .FirstOrDefaultAsync();

        if (studentProfile is null)
        {
            return [];
        }

        var ownerUserIds = new[] { studentProfile.UserId, studentProfile.PortalCustomerUserId }
            .Where(id => !string.IsNullOrWhiteSpace(id))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var enrollmentCourseIds = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                ownerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed) &&
                enrollment.Course != null &&
                !enrollment.Course.IsDeleted &&
                enrollment.Course.SemesterId == semesterId)
            .Select(enrollment => enrollment.CourseId)
            .Distinct()
            .ToListAsync();

        var memberCourseIds = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.Course != null &&
                !member.CourseGroup.Course.IsDeleted &&
                member.CourseGroup.Course.SemesterId == semesterId &&
                (ownerUserIds.Contains(member.UserId) ||
                 member.StudentProfileId == studentProfile.Id ||
                 (member.Enrollment != null &&
                  !member.Enrollment.IsDeleted &&
                  ownerUserIds.Contains(member.Enrollment.UserId))))
            .Select(member => member.CourseGroup!.CourseId)
            .Distinct()
            .ToListAsync();

        return enrollmentCourseIds.Concat(memberCourseIds).ToHashSet();
    }

    private async Task<HashSet<int>> LoadEmployeeCourseIdsAsync(string userId, int semesterId)
    {
        var lecturerId = await Context.Workers
            .AsNoTracking()
            .Where(worker =>
                !worker.IsDeleted &&
                worker.UserId == userId &&
                worker.LecturerProfile != null &&
                !worker.LecturerProfile.IsDeleted)
            .Select(worker => (int?)worker.LecturerProfile!.Id)
            .FirstOrDefaultAsync();

        if (lecturerId is null)
        {
            return [];
        }

        var courseIds = await Context.Courses
            .AsNoTracking()
            .Where(course =>
                !course.IsDeleted &&
                course.SemesterId == semesterId &&
                !ExcludedCourseStatuses.Contains(course.Status) &&
                (course.MainLecturerId == lecturerId ||
                 course.Deliveries.Any(delivery =>
                     !delivery.IsDeleted &&
                     delivery.Lecturers.Any(lecturer =>
                         !lecturer.IsDeleted &&
                         lecturer.LecturerId == lecturerId))))
            .Select(course => course.Id)
            .ToListAsync();

        return courseIds.ToHashSet();
    }

    private static PortalScheduleRangeResponseDto EmptyRange(
        int semesterId,
        string semesterName,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc)
    {
        return new PortalScheduleRangeResponseDto
        {
            SemesterId = semesterId,
            SemesterName = semesterName,
            RangeStartUtc = rangeStartUtc,
            RangeEndUtc = rangeEndUtc,
            Items = []
        };
    }

    private static DateTime EnsureUtc(DateTime value) =>
        value.Kind == DateTimeKind.Utc ? value : DateTime.SpecifyKind(value, DateTimeKind.Utc);

    private static string GetStatusLabel(CourseMeetingStatus status)
    {
        return status switch
        {
            CourseMeetingStatus.Scheduled => "Zaplanowane",
            CourseMeetingStatus.Cancelled => "Odwołane",
            CourseMeetingStatus.Completed => "Zakończone",
            CourseMeetingStatus.Rescheduled => "Przełożone",
            _ => "Nieznany status"
        };
    }
}
