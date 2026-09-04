using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models;
using Sklep.Models.DTO.Schedule;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Infrastructure.Repositories;

public class ScheduleRepository : BaseRepository, IScheduleRepository
{
    /// <summary>
    /// Siatka tygodnia nie jest w stanie narysować dziesiątek tysięcy spotkań (JSON + React).
    /// </summary>
    public const int MaxReturnedMeetings = 2500;

    private readonly IScheduleSettingsProvider _scheduleSettingsProvider;

    public ScheduleRepository(
        SklepDbContext context,
        IScheduleSettingsProvider scheduleSettingsProvider)
        : base(context)
    {
        _scheduleSettingsProvider = scheduleSettingsProvider;
    }

    public Task<bool> SemesterExistsAsync(int semesterId) =>
        Context.Semesters.AsNoTracking().AnyAsync(s => s.Id == semesterId);

    public async Task<(DateTime StartUtc, DateTime EndUtc)?> GetSemesterUtcBoundsAsync(int semesterId)
    {
        var row = await Context.Semesters
            .AsNoTracking()
            .Where(s => s.Id == semesterId)
            .Select(s => new { s.StartDate, s.EndDate })
            .FirstOrDefaultAsync();

        return row is null ? null : (row.StartDate, row.EndDate);
    }

    public Task<int?> GetSemesterIdForCourseAsync(int courseId) =>
        Context.Courses
            .AsNoTracking()
            .Where(c => c.Id == courseId)
            .Select(c => (int?)c.SemesterId)
            .FirstOrDefaultAsync();

    public async Task<PagedResult<ScheduleCourseListItemDto>> GetCoursesBySemesterAsync(
        ScheduleCourseListQuery query)
    {
        query.Normalize();

        var courses = Context.Courses.AsNoTracking().Where(course => course.SemesterId == query.SemesterId);
        if (query.DeliveryModeId is int deliveryModeId)
        {
            courses = courses.Where(course => course.DefaultDeliveryModeId == deliveryModeId);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length >= 3)
        {
            courses = courses.Where(course =>
                course.Code.Contains(search) ||
                (course.Subject != null && course.Subject.Title.Contains(search)));
        }

        IReadOnlySet<int>? missingHourCourseIds = null;
        if (query.OnlyMissingHours)
        {
            missingHourCourseIds = await GetMissingHourCourseIdsAsync(query.SemesterId);
            courses = courses.Where(course => missingHourCourseIds.Contains(course.Id));
        }

        var totalCount = await courses.CountAsync();
        var items = await ApplyScheduleCourseSort(courses, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(course => new ScheduleCourseListItemDto
            {
                Id = course.Id,
                Code = course.Code,
                SubjectTitle = course.Subject != null ? course.Subject.Title : string.Empty,
                SemesterId = course.SemesterId,
                SemesterName = course.Semester != null ? course.Semester.Name : string.Empty,
                DeliveryModeId = course.DefaultDeliveryModeId,
                DeliveryModeName = course.DefaultDeliveryMode != null
                    ? course.DefaultDeliveryMode.Name
                    : string.Empty,
                HasMissingHours = false
            })
            .ToListAsync();

        await AttachHasMissingHoursAsync(items, query.SemesterId, missingHourCourseIds);
        return PagedResult<ScheduleCourseListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    public async Task<PagedResult<ScheduleFilterCourseGroupDto>> GetScheduleCourseGroupsAsync(
        ScheduleFilterListQuery query)
    {
        query.Normalize();

        var groups = Context.CourseGroups
            .AsNoTracking()
            .Where(group => group.IsActive && group.Course != null && group.Course.SemesterId == query.SemesterId);

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length >= 3)
        {
            groups = groups.Where(group =>
                group.Name.Contains(search) ||
                (group.Course != null && group.Course.Code.Contains(search)));
        }

        var totalCount = await groups.CountAsync();
        var items = await groups
            .OrderBy(group => group.Course!.Code)
            .ThenBy(group => group.Name)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(group => new ScheduleFilterCourseGroupDto
            {
                Id = group.Id,
                CourseId = group.CourseId,
                CourseCode = group.Course != null ? group.Course.Code : string.Empty,
                Name = group.Name
            })
            .ToListAsync();

        return PagedResult<ScheduleFilterCourseGroupDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    public async Task<PagedResult<ScheduleFilterStudentGroupDto>> GetScheduleStudentGroupsAsync(
        ScheduleFilterListQuery query)
    {
        query.Normalize();

        var groups = Context.StudentGroups
            .AsNoTracking()
            .Where(group =>
                group.IsActive &&
                group.CourseGroups.Any(link =>
                    link.CourseGroup != null &&
                    link.CourseGroup.IsActive &&
                    link.CourseGroup.Course != null &&
                    link.CourseGroup.Course.SemesterId == query.SemesterId));

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length >= 3)
        {
            groups = groups.Where(group => group.Code.Contains(search) || group.Name.Contains(search));
        }

        var totalCount = await groups.CountAsync();
        var items = await groups
            .OrderBy(group => group.Code)
            .ThenBy(group => group.Name)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(group => new ScheduleFilterStudentGroupDto
            {
                Id = group.Id,
                Code = group.Code,
                Name = group.Name
            })
            .ToListAsync();

        return PagedResult<ScheduleFilterStudentGroupDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private static IQueryable<Course> ApplyScheduleCourseSort(
        IQueryable<Course> courses,
        ScheduleCourseListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "id" => descending ? courses.OrderByDescending(course => course.Id) : courses.OrderBy(course => course.Id),
            "subjecttitle" => descending
                ? courses.OrderByDescending(course => course.Subject != null ? course.Subject.Title : string.Empty)
                : courses.OrderBy(course => course.Subject != null ? course.Subject.Title : string.Empty),
            "deliverymodename" => descending
                ? courses.OrderByDescending(course =>
                    course.DefaultDeliveryMode != null ? course.DefaultDeliveryMode.Name : string.Empty)
                : courses.OrderBy(course =>
                    course.DefaultDeliveryMode != null ? course.DefaultDeliveryMode.Name : string.Empty),
            _ => descending
                ? courses.OrderByDescending(course => course.Code)
                : courses.OrderBy(course => course.Code)
        };
    }

    private async Task<IReadOnlySet<int>> GetMissingHourCourseIdsAsync(int semesterId)
    {
        var deliveries = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(delivery => delivery.Course != null && delivery.Course.SemesterId == semesterId)
            .Select(delivery => new { delivery.CourseId, delivery.Id, delivery.DurationMinutes })
            .ToListAsync();

        if (deliveries.Count == 0)
        {
            return new HashSet<int>();
        }

        var plannedMinutesByDelivery = await GetPlannedMinutesByDeliveryAsync(
            semesterId,
            deliveries.Select(delivery => delivery.Id).ToList());
        var lessonHourMinutes = await _scheduleSettingsProvider.GetLessonHourMinutesAsync();

        return deliveries
            .GroupBy(delivery => delivery.CourseId)
            .Where(group => group.Any(delivery =>
            {
                var plannedMinutes = plannedMinutesByDelivery.GetValueOrDefault(delivery.Id, 0);
                var requiredMinutes = LessonHourConstants.ToRequiredMeetingMinutes(
                    delivery.DurationMinutes,
                    lessonHourMinutes);
                return requiredMinutes > plannedMinutes;
            }))
            .Select(group => group.Key)
            .ToHashSet();
    }

    private async Task AttachHasMissingHoursAsync(
        IList<ScheduleCourseListItemDto> courses,
        int semesterId,
        IReadOnlySet<int>? knownMissingHourCourseIds)
    {
        if (courses.Count == 0)
        {
            return;
        }

        if (knownMissingHourCourseIds is not null)
        {
            foreach (var course in courses)
            {
                course.HasMissingHours = knownMissingHourCourseIds.Contains(course.Id);
            }

            return;
        }

        var courseIds = courses.Select(course => course.Id).ToList();
        var deliveries = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(delivery => courseIds.Contains(delivery.CourseId))
            .Select(delivery => new { delivery.CourseId, delivery.Id, delivery.DurationMinutes })
            .ToListAsync();

        var plannedMinutesByDelivery = await GetPlannedMinutesByDeliveryAsync(
            semesterId,
            deliveries.Select(delivery => delivery.Id).ToList());
        var lessonHourMinutes = await _scheduleSettingsProvider.GetLessonHourMinutesAsync();

        var missingHoursByCourse = deliveries
            .GroupBy(delivery => delivery.CourseId)
            .ToDictionary(
                group => group.Key,
                group => group.Any(delivery =>
                {
                    var plannedMinutes = plannedMinutesByDelivery.GetValueOrDefault(delivery.Id, 0);
                    var requiredMinutes = LessonHourConstants.ToRequiredMeetingMinutes(
                        delivery.DurationMinutes,
                        lessonHourMinutes);
                    return requiredMinutes > plannedMinutes;
                }));

        foreach (var course in courses)
        {
            course.HasMissingHours = missingHoursByCourse.GetValueOrDefault(course.Id, false);
        }
    }

    private async Task<Dictionary<int, int>> GetPlannedMinutesByDeliveryAsync(
        int semesterId,
        IReadOnlyCollection<int> deliveryIds)
    {
        if (deliveryIds.Count == 0)
        {
            return new Dictionary<int, int>();
        }

        return await Context.CourseMeetings
            .AsNoTracking()
            .Where(meeting => !meeting.IsDeleted)
            .Where(meeting => meeting.Course != null && meeting.Course.SemesterId == semesterId)
            .Where(meeting => deliveryIds.Contains(meeting.CourseDeliveryId))
            .Where(meeting =>
                meeting.Status == CourseMeetingStatus.Scheduled ||
                meeting.Status == CourseMeetingStatus.Completed)
            .GroupBy(meeting => meeting.CourseDeliveryId)
            .Select(group => new
            {
                DeliveryId = group.Key,
                Minutes = group.Sum(meeting => EF.Functions.DateDiffMinute(meeting.StartAt, meeting.EndAt))
            })
            .ToDictionaryAsync(row => row.DeliveryId, row => Math.Max(0, row.Minutes));
    }

    public async Task<IList<int>> GetRelatedCourseIdsAsync(
        int semesterId,
        IReadOnlyList<int>? courseGroupIds,
        IReadOnlyList<int>? studentGroupIds,
        IReadOnlyList<int>? studentProfileIds)
    {
        var query = Context.CourseGroups
            .AsNoTracking()
            .Where(group => group.IsActive && group.Course != null && group.Course.SemesterId == semesterId);

        if (courseGroupIds is { Count: > 0 })
        {
            query = query.Where(group => courseGroupIds.Contains(group.Id));
        }

        if (studentGroupIds is { Count: > 0 })
        {
            query = query.Where(group =>
                group.StudentGroups.Any(item => studentGroupIds.Contains(item.StudentGroupId)));
        }

        if (studentProfileIds is { Count: > 0 })
        {
            query = query.Where(group =>
                group.Members.Any(member =>
                    member.IsActive &&
                    member.StudentProfileId.HasValue &&
                    studentProfileIds.Contains(member.StudentProfileId.Value)));
        }

        return await query
            .Select(group => group.CourseId)
            .Distinct()
            .ToListAsync();
    }

    public Task<ScheduleMeetingsQueryResult> GetMeetingsForWeekAsync(
        int semesterId,
        DateTime weekStartUtc,
        IReadOnlyList<int>? courseIds,
        IReadOnlyList<int>? courseGroupIds,
        IReadOnlyList<int>? studentGroupIds,
        IReadOnlyList<int>? studentProfileIds,
        IReadOnlyList<int>? lecturerIds,
        IReadOnlyList<int>? roomIds,
        IReadOnlyList<int>? statuses,
        IReadOnlyList<int>? timeGridIds) =>
        GetMeetingsForRangeAsync(
            semesterId,
            weekStartUtc,
            weekStartUtc.AddDays(7),
            courseIds,
            courseGroupIds,
            studentGroupIds,
            studentProfileIds,
            lecturerIds,
            roomIds,
            statuses,
            timeGridIds);

    public async Task<ScheduleMeetingsQueryResult> GetMeetingsForRangeAsync(
        int semesterId,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc,
        IReadOnlyList<int>? courseIds,
        IReadOnlyList<int>? courseGroupIds,
        IReadOnlyList<int>? studentGroupIds,
        IReadOnlyList<int>? studentProfileIds,
        IReadOnlyList<int>? lecturerIds,
        IReadOnlyList<int>? roomIds,
        IReadOnlyList<int>? statuses,
        IReadOnlyList<int>? timeGridIds)
    {
        var query = Context.CourseMeetings
            .AsNoTracking()
            .Where(m => !m.IsDeleted)
            .Where(m => m.Course != null && m.Course.SemesterId == semesterId)
            .Where(m => m.StartAt < rangeEndUtc && m.EndAt > rangeStartUtc);

        var hasAudienceCourseFilter =
            courseIds is { Count: > 0 }
            || courseGroupIds is { Count: > 0 }
            || studentGroupIds is { Count: > 0 }
            || studentProfileIds is { Count: > 0 };

        if (hasAudienceCourseFilter)
        {
            IReadOnlyList<int> resolvedCourseIds = courseIds ?? Array.Empty<int>();
            if (courseGroupIds is { Count: > 0 } || studentGroupIds is { Count: > 0 } || studentProfileIds is { Count: > 0 })
            {
                var relatedCourseIds = await GetRelatedCourseIdsAsync(
                    semesterId,
                    courseGroupIds,
                    studentGroupIds,
                    studentProfileIds);
                resolvedCourseIds = resolvedCourseIds.Count > 0
                    ? resolvedCourseIds.Intersect(relatedCourseIds).ToList()
                    : relatedCourseIds.ToList();
            }

            if (resolvedCourseIds.Count == 0)
            {
                return new ScheduleMeetingsQueryResult
                {
                    Meetings = new List<ScheduleMeetingDto>(),
                    Truncated = false,
                    TotalCount = 0
                };
            }

            query = query.Where(m => resolvedCourseIds.Contains(m.CourseId));
        }

        if (lecturerIds is { Count: > 0 })
        {
            query = query.Where(m => lecturerIds.Contains(m.LecturerId));
        }

        if (roomIds is { Count: > 0 })
        {
            query = query.Where(m => roomIds.Contains(m.RoomId));
        }

        if (statuses is { Count: > 0 })
        {
            query = query.Where(m => statuses.Contains((int)m.Status));
        }

        if (timeGridIds is { Count: > 0 })
        {
            query = query.Where(m => m.TimeGridId.HasValue && timeGridIds.Contains(m.TimeGridId.Value));
        }

        var sampleCount = await query.Take(MaxReturnedMeetings + 1).CountAsync();
        var truncated = sampleCount > MaxReturnedMeetings;
        var hasNarrowFilter = HasNarrowingAudienceFilter(
            courseIds,
            courseGroupIds,
            studentGroupIds,
            studentProfileIds,
            lecturerIds,
            roomIds);

        if (truncated && !hasNarrowFilter)
        {
            return new ScheduleMeetingsQueryResult
            {
                Meetings = new List<ScheduleMeetingDto>(),
                Truncated = true,
                TotalCount = sampleCount
            };
        }

        var meetings = await ProjectToScheduleMeetingDto(
                query.OrderBy(m => m.StartAt).Take(MaxReturnedMeetings))
            .ToListAsync();

        return new ScheduleMeetingsQueryResult
        {
            Meetings = meetings,
            Truncated = truncated,
            TotalCount = truncated ? sampleCount : meetings.Count
        };
    }

    private static bool HasNarrowingAudienceFilter(
        IReadOnlyList<int>? courseIds,
        IReadOnlyList<int>? courseGroupIds,
        IReadOnlyList<int>? studentGroupIds,
        IReadOnlyList<int>? studentProfileIds,
        IReadOnlyList<int>? lecturerIds,
        IReadOnlyList<int>? roomIds) =>
        courseIds is { Count: > 0 }
        || courseGroupIds is { Count: > 0 }
        || studentGroupIds is { Count: > 0 }
        || studentProfileIds is { Count: > 0 }
        || lecturerIds is { Count: > 0 }
        || roomIds is { Count: > 0 };

    public async Task<IList<ScheduleMeetingDto>> GetMeetingsForCourseAsync(int courseId)
    {
        return await ProjectToScheduleMeetingDto(
                Context.CourseMeetings
                    .AsNoTracking()
                    .Where(m => !m.IsDeleted)
                    .Where(m => m.CourseId == courseId)
                    .OrderBy(m => m.StartAt))
            .ToListAsync();
    }

    public async Task<ScheduleMeetingDto?> GetMeetingAsync(int meetingId)
    {
        return await ProjectToScheduleMeetingDto(
                Context.CourseMeetings
                    .AsNoTracking()
                    .Where(m => !m.IsDeleted)
                    .Where(m => m.Id == meetingId))
            .FirstOrDefaultAsync();
    }

    public async Task<ScheduleCourseGenerationContextDto?> GetCourseGenerationContextAsync(
        int courseId,
        int semesterId)
    {
        return await Context.Courses
            .AsNoTracking()
            .Where(c => c.Id == courseId && c.SemesterId == semesterId)
            .Select(c => new ScheduleCourseGenerationContextDto
            {
                CourseId = c.Id,
                CourseCode = c.Code,
                CourseTitle = c.Subject != null ? c.Subject.Title : string.Empty,
                SemesterId = c.SemesterId,
                CourseStartDate = c.StartDate,
                CourseEndDate = c.EndDate,
                DefaultDeliveryModeId = c.DefaultDeliveryModeId,
                DefaultDeliveryModeName = c.DefaultDeliveryMode != null ? c.DefaultDeliveryMode.Name : string.Empty,
                Deliveries = c.Deliveries
                    .OrderBy(d => d.SortOrder)
                    .Select(d => new ScheduleCourseDeliveryGenerationDto
                    {
                        CourseDeliveryId = d.Id,
                        FormName = d.CourseDeliveryForm != null ? d.CourseDeliveryForm.Name : string.Empty,
                        DurationMinutes = d.DurationMinutes,
                        RequiresComputerRoom = d.SubjectDelivery != null && d.SubjectDelivery.RequiresComputerRoom,
                        Lecturers = d.Lecturers
                            .OrderBy(l => l.SortOrder)
                            .Select(l => new ScheduleCourseDeliveryLecturerGenerationDto
                            {
                                LecturerId = l.LecturerId,
                                LecturerFullName = l.Lecturer != null
                                    ? (l.Lecturer.FirstName + " " + l.Lecturer.LastName).Trim()
                                    : string.Empty,
                                SortOrder = l.SortOrder
                            })
                            .ToList()
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync();
    }

    public async Task<IList<ScheduleRoomCandidateDto>> GetActiveRoomCandidatesAsync()
    {
        return await Context.Rooms
            .AsNoTracking()
            .Where(r => r.IsActive)
            .OrderBy(r => r.SortOrder)
            .ThenBy(r => r.Name)
            .Select(r => new ScheduleRoomCandidateDto
            {
                Id = r.Id,
                Name = r.Name,
                Capacity = r.Capacity,
                IsOnline = r.IsOnline,
                IsComputerRoom = r.IsComputerRoom,
                AllowsConcurrentMeetings = r.AllowsConcurrentMeetings,
                SortOrder = r.SortOrder
            })
            .ToListAsync();
    }

    public Task<IList<ScheduleOverlapMeetingDto>> GetOverlapMeetingsInWindowAsync(
        int semesterId,
        DateTime windowStartUtc,
        DateTime windowEndUtc) =>
        GetOverlapSnapshotAsync(semesterId, windowStartUtc, windowEndUtc, includeMeetingIds: null);

    public async Task<IList<ScheduleOverlapMeetingDto>> GetOverlapSnapshotAsync(
        int semesterId,
        DateTime? windowStartUtc,
        DateTime? windowEndUtc,
        IReadOnlyCollection<int>? includeMeetingIds)
    {
        var query = Context.CourseMeetings
            .AsNoTracking()
            .Where(m => !m.IsDeleted)
            .Where(m => m.Course != null && m.Course.SemesterId == semesterId);

        var hasWindow = windowStartUtc.HasValue && windowEndUtc.HasValue && windowStartUtc.Value < windowEndUtc.Value;
        var hasIds = includeMeetingIds is { Count: > 0 };

        if (hasWindow && hasIds)
        {
            var from = windowStartUtc!.Value;
            var to = windowEndUtc!.Value;
            query = query.Where(m =>
                includeMeetingIds!.Contains(m.Id) ||
                (m.Status != CourseMeetingStatus.Cancelled &&
                 m.Status != CourseMeetingStatus.Rescheduled &&
                 m.StartAt < to &&
                 m.EndAt > from));
        }
        else if (hasWindow)
        {
            var from = windowStartUtc!.Value;
            var to = windowEndUtc!.Value;
            query = query.Where(m =>
                m.Status != CourseMeetingStatus.Cancelled &&
                m.Status != CourseMeetingStatus.Rescheduled &&
                m.StartAt < to &&
                m.EndAt > from);
        }
        else if (hasIds)
        {
            query = query.Where(m => includeMeetingIds!.Contains(m.Id));
        }
        else
        {
            return new List<ScheduleOverlapMeetingDto>();
        }

        return await ProjectToOverlapMeetingDto(query).ToListAsync();
    }

    public async Task<IList<ScheduleRoomOccupancyDto>> GetRoomOccupancyAsync(
        int semesterId,
        DateTime rangeStartUtc,
        DateTime rangeEndUtc)
    {
        return await Context.CourseMeetings
            .AsNoTracking()
            .Where(m => !m.IsDeleted)
            .Where(m => m.Course != null && m.Course.SemesterId == semesterId)
            .Where(m => m.Status != CourseMeetingStatus.Cancelled && m.Status != CourseMeetingStatus.Rescheduled)
            .Where(m => m.StartAt < rangeEndUtc && m.EndAt > rangeStartUtc)
            .Select(m => new ScheduleRoomOccupancyDto
            {
                MeetingId = m.Id,
                RoomId = m.RoomId,
                StartAt = m.StartAt,
                EndAt = m.EndAt,
                Status = (int)m.Status
            })
            .ToListAsync();
    }

    public async Task<IReadOnlyDictionary<int, string>> GetCourseDefaultDeliveryModeNamesAsync(
        IReadOnlyCollection<int> courseIds)
    {
        if (courseIds.Count == 0)
        {
            return new Dictionary<int, string>();
        }

        return await Context.Courses
            .AsNoTracking()
            .Where(c => courseIds.Contains(c.Id))
            .ToDictionaryAsync(
                c => c.Id,
                c => c.DefaultDeliveryMode != null ? c.DefaultDeliveryMode.Name : string.Empty);
    }

    public async Task<IReadOnlyDictionary<int, ScheduleRoomMetaDto>> GetRoomMetaByIdsAsync(
        IReadOnlyCollection<int> roomIds)
    {
        if (roomIds.Count == 0)
        {
            return new Dictionary<int, ScheduleRoomMetaDto>();
        }

        return await Context.Rooms
            .AsNoTracking()
            .Where(r => roomIds.Contains(r.Id))
            .ToDictionaryAsync(
                r => r.Id,
                r => new ScheduleRoomMetaDto
                {
                    AllowsConcurrentMeetings = r.AllowsConcurrentMeetings,
                    Capacity = r.Capacity
                });
    }

    public async Task<IReadOnlyDictionary<int, int>> GetMeetingIdToCourseIdAsync(
        IReadOnlyCollection<int> meetingIds)
    {
        if (meetingIds.Count == 0)
        {
            return new Dictionary<int, int>();
        }

        return await Context.CourseMeetings
            .AsNoTracking()
            .Where(m => meetingIds.Contains(m.Id))
            .ToDictionaryAsync(m => m.Id, m => m.CourseId);
    }

    public async Task<IReadOnlyDictionary<int, HashSet<string>>> GetActiveMemberUserIdsByCourseIdsAsync(
        IReadOnlyCollection<int> courseIds)
    {
        if (courseIds.Count == 0)
        {
            return new Dictionary<int, HashSet<string>>();
        }

        var rows = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(m => m.IsActive && m.CourseGroup != null && courseIds.Contains(m.CourseGroup.CourseId))
            .Select(m => new { m.CourseGroup!.CourseId, m.UserId })
            .ToListAsync();

        var dict = courseIds.ToDictionary(id => id, _ => new HashSet<string>(StringComparer.Ordinal));
        foreach (var row in rows)
        {
            if (string.IsNullOrWhiteSpace(row.UserId))
            {
                continue;
            }

            if (dict.TryGetValue(row.CourseId, out var set))
            {
                set.Add(row.UserId);
            }
        }

        return dict;
    }

    public async Task<IReadOnlyDictionary<int, int>> GetMaxActiveGroupMemberCountByCourseIdsAsync(
        IReadOnlyCollection<int> courseIds)
    {
        if (courseIds.Count == 0)
        {
            return new Dictionary<int, int>();
        }

        var members = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(m => m.IsActive && m.CourseGroup != null && courseIds.Contains(m.CourseGroup.CourseId))
            .GroupBy(m => new { m.CourseGroup!.CourseId, m.CourseGroupId })
            .Select(group => new { group.Key.CourseId, Count = group.Count() })
            .ToListAsync();

        return members
            .GroupBy(item => item.CourseId)
            .ToDictionary(group => group.Key, group => group.Max(item => item.Count));
    }

    public async Task<IReadOnlySet<DateOnly>> GetActiveHolidayDatesAsync(DateOnly fromInclusive, DateOnly toInclusive)
    {
        var dates = await Context.ScheduleHolidays
            .AsNoTracking()
            .Where(h => h.IsActive && h.Date >= fromInclusive && h.Date <= toInclusive)
            .Select(h => h.Date)
            .ToListAsync();

        return dates.ToHashSet();
    }

    public async Task<IReadOnlySet<int>> GetCourseIdsInSemesterAsync(
        int semesterId,
        IReadOnlyCollection<int> courseIds)
    {
        if (courseIds.Count == 0)
        {
            return new HashSet<int>();
        }

        var ids = await Context.Courses
            .AsNoTracking()
            .Where(course => course.SemesterId == semesterId && courseIds.Contains(course.Id))
            .Select(course => course.Id)
            .ToListAsync();
        return ids.ToHashSet();
    }

    public async Task<IReadOnlySet<int>> GetActiveRoomIdsAsync(IReadOnlyCollection<int> roomIds)
    {
        if (roomIds.Count == 0)
        {
            return new HashSet<int>();
        }

        var ids = await Context.Rooms
            .AsNoTracking()
            .Where(room => room.IsActive && roomIds.Contains(room.Id))
            .Select(room => room.Id)
            .ToListAsync();
        return ids.ToHashSet();
    }

    public async Task<IReadOnlySet<int>> GetExistingLecturerIdsAsync(IReadOnlyCollection<int> lecturerIds)
    {
        if (lecturerIds.Count == 0)
        {
            return new HashSet<int>();
        }

        var ids = await Context.Lecturers
            .AsNoTracking()
            .Where(lecturer => lecturerIds.Contains(lecturer.Id))
            .Select(lecturer => lecturer.Id)
            .ToListAsync();
        return ids.ToHashSet();
    }

    public async Task<IReadOnlySet<int>> GetExistingDeliveryModeIdsAsync(IReadOnlyCollection<int> deliveryModeIds)
    {
        if (deliveryModeIds.Count == 0)
        {
            return new HashSet<int>();
        }

        var ids = await Context.DeliveryModes
            .AsNoTracking()
            .Where(mode => deliveryModeIds.Contains(mode.Id))
            .Select(mode => mode.Id)
            .ToListAsync();
        return ids.ToHashSet();
    }

    public async Task<IReadOnlySet<int>> GetActiveTimeGridIdsAsync(IReadOnlyCollection<int> timeGridIds)
    {
        if (timeGridIds.Count == 0)
        {
            return new HashSet<int>();
        }

        var ids = await Context.TimeGrids
            .AsNoTracking()
            .Where(grid => grid.IsActive && timeGridIds.Contains(grid.Id))
            .Select(grid => grid.Id)
            .ToListAsync();
        return ids.ToHashSet();
    }

    public async Task<IReadOnlySet<(int CourseDeliveryId, int CourseId)>> GetCourseDeliveryPairsAsync(
        IReadOnlyCollection<int> courseDeliveryIds)
    {
        if (courseDeliveryIds.Count == 0)
        {
            return new HashSet<(int, int)>();
        }

        var pairs = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(delivery => courseDeliveryIds.Contains(delivery.Id))
            .Select(delivery => new { delivery.Id, delivery.CourseId })
            .ToListAsync();
        return pairs.Select(pair => (pair.Id, pair.CourseId)).ToHashSet();
    }

    public async Task<IReadOnlySet<(int CourseDeliveryId, int LecturerId)>> GetCourseDeliveryLecturerPairsAsync(
        IReadOnlyCollection<int> courseDeliveryIds)
    {
        if (courseDeliveryIds.Count == 0)
        {
            return new HashSet<(int, int)>();
        }

        var pairs = await Context.CourseDeliveryLecturers
            .AsNoTracking()
            .Where(link => courseDeliveryIds.Contains(link.CourseDeliveryId))
            .Select(link => new { link.CourseDeliveryId, link.LecturerId })
            .ToListAsync();
        return pairs.Select(pair => (pair.CourseDeliveryId, pair.LecturerId)).ToHashSet();
    }

    public Task<bool> CourseBelongsToSemesterAsync(int courseId, int semesterId) =>
        Context.Courses.AsNoTracking().AnyAsync(c => c.Id == courseId && c.SemesterId == semesterId);

    public Task<bool> CourseDeliveryBelongsToCourseAsync(int courseDeliveryId, int courseId) =>
        Context.CourseDeliveries.AsNoTracking()
            .AnyAsync(d => d.Id == courseDeliveryId && d.CourseId == courseId);

    public Task<bool> LecturerBelongsToCourseDeliveryAsync(int lecturerId, int courseDeliveryId) =>
        Context.CourseDeliveryLecturers.AsNoTracking()
            .AnyAsync(l => l.CourseDeliveryId == courseDeliveryId && l.LecturerId == lecturerId);

    public Task<bool> ActiveRoomExistsAsync(int roomId) =>
        Context.Rooms.AsNoTracking().AnyAsync(r => r.Id == roomId && r.IsActive);

    public Task<bool> LecturerExistsAsync(int lecturerId) =>
        Context.Lecturers.AsNoTracking().AnyAsync(l => l.Id == lecturerId);

    public Task<bool> DeliveryModeExistsAsync(int deliveryModeId) =>
        Context.DeliveryModes.AsNoTracking().AnyAsync(d => d.Id == deliveryModeId);

    public Task<bool> ActiveTimeGridExistsAsync(int timeGridId) =>
        Context.TimeGrids.AsNoTracking().AnyAsync(g => g.Id == timeGridId && g.IsActive);

    public async Task SaveScheduleBatchAsync(ScheduleSaveRequest request)
    {
        await using var transaction = await Context.Database.BeginTransactionAsync();

        var meetingCourseIds = request.Meetings.Select(item => item.CourseId).Distinct().ToList();
        var validCourseIds = await GetCourseIdsInSemesterAsync(request.SemesterId, meetingCourseIds);
        var deliveryIds = request.Meetings.Select(item => item.CourseDeliveryId).Distinct().ToList();
        var deliveryPairs = await GetCourseDeliveryPairsAsync(deliveryIds);
        var deliveryLecturerPairs = await GetCourseDeliveryLecturerPairsAsync(deliveryIds);

        foreach (var deleteId in request.DeletedMeetingIds.Distinct())
        {
            var toDelete = await Context.CourseMeetings.FirstOrDefaultAsync(m => m.Id == deleteId);
            if (toDelete is null)
            {
                continue;
            }

            if (!validCourseIds.Contains(toDelete.CourseId) &&
                !await CourseBelongsToSemesterAsync(toDelete.CourseId, request.SemesterId))
            {
                throw new InvalidOperationException($"Spotkanie {deleteId} nie należy do podanego semestru.");
            }

            toDelete.IsDeleted = true;
        }

        foreach (var item in request.Meetings)
        {
            if (!validCourseIds.Contains(item.CourseId))
            {
                throw new InvalidOperationException($"Kurs {item.CourseId} nie należy do semestru {request.SemesterId}.");
            }

            if (!deliveryPairs.Contains((item.CourseDeliveryId, item.CourseId)))
            {
                throw new InvalidOperationException(
                    $"Forma realizacji {item.CourseDeliveryId} nie należy do kursu {item.CourseId}.");
            }

            if (!deliveryLecturerPairs.Contains((item.CourseDeliveryId, item.LecturerId)))
            {
                throw new InvalidOperationException(
                    $"Prowadzacy {item.LecturerId} nie jest przypisany do formy realizacji {item.CourseDeliveryId}.");
            }

            if (item.Id is null or 0)
            {
                if (item.RescheduledFromMeetingId.HasValue)
                {
                    var source = await Context.CourseMeetings.FirstOrDefaultAsync(
                        m => m.Id == item.RescheduledFromMeetingId.Value);
                    if (source is null)
                    {
                        throw new InvalidOperationException(
                            $"Nie znaleziono spotkania zrodlowego {item.RescheduledFromMeetingId.Value} dla nastepcy.");
                    }

                    if (!validCourseIds.Contains(source.CourseId) &&
                        !await CourseBelongsToSemesterAsync(source.CourseId, request.SemesterId))
                    {
                        throw new InvalidOperationException(
                            $"Spotkanie zrodlowe {source.Id} nie nalezy do podanego semestru.");
                    }

                    if (source.CourseId != item.CourseId)
                    {
                        throw new InvalidOperationException(
                            $"Nastepca przelozonego spotkania {source.Id} musi nalezec do tego samego kursu.");
                    }
                }

                var created = new CourseMeeting
                {
                    CourseId = item.CourseId,
                    CourseDeliveryId = item.CourseDeliveryId,
                    RoomId = item.RoomId,
                    LecturerId = item.LecturerId,
                    DeliveryModeId = item.DeliveryModeId,
                    TimeGridId = item.TimeGridId,
                    StartAt = item.StartAt,
                    EndAt = item.EndAt,
                    Status = CourseMeetingStatus.Scheduled,
                    CancellationReason = string.Empty,
                    ChangeReason = string.Empty,
                    RescheduledFromMeetingId = item.RescheduledFromMeetingId,
                    Topic = string.Empty,
                    Notes = string.Empty
                };
                Context.CourseMeetings.Add(created);
                continue;
            }

            var existing = await Context.CourseMeetings.FirstOrDefaultAsync(m => m.Id == item.Id);
            if (existing is null)
            {
                throw new InvalidOperationException($"Nie znaleziono spotkania o Id {item.Id}.");
            }

            if (!validCourseIds.Contains(existing.CourseId) &&
                !await CourseBelongsToSemesterAsync(existing.CourseId, request.SemesterId))
            {
                throw new InvalidOperationException($"Spotkanie {item.Id} nie należy do podanego semestru.");
            }

            if (existing.CourseId != item.CourseId)
            {
                throw new InvalidOperationException("Zmiana kursu spotkania nie jest dozwolona.");
            }

            var requestedStatus = (CourseMeetingStatus)item.Status;

            if (existing.Status == CourseMeetingStatus.Rescheduled)
            {
                throw new InvalidOperationException($"Spotkanie {item.Id} ma status przełożone i nie podlega edycji.");
            }

            if (requestedStatus == CourseMeetingStatus.Completed && existing.Status != CourseMeetingStatus.Completed)
            {
                throw new InvalidOperationException("Status Completed jest ustawiany automatycznie przez system.");
            }

            if (requestedStatus == CourseMeetingStatus.Cancelled)
            {
                existing.Status = CourseMeetingStatus.Cancelled;
                existing.CancellationReason = item.CancellationReason;
                existing.ChangeReason = string.Empty;
                existing.StartAt = item.StartAt;
                existing.EndAt = item.EndAt;
                existing.RoomId = item.RoomId;
                existing.LecturerId = item.LecturerId;
                existing.CourseDeliveryId = item.CourseDeliveryId;
                existing.DeliveryModeId = item.DeliveryModeId;
                existing.TimeGridId = item.TimeGridId;
                continue;
            }

            if (requestedStatus == CourseMeetingStatus.Rescheduled)
            {
                if (existing.Status != CourseMeetingStatus.Scheduled && existing.Status != CourseMeetingStatus.Completed)
                {
                    throw new InvalidOperationException($"Spotkanie {item.Id} nie moze zostac oznaczone jako przelozone.");
                }

                existing.Status = CourseMeetingStatus.Rescheduled;
                existing.CancellationReason = string.Empty;
                existing.ChangeReason = item.ChangeReason;
                continue;
            }

            if (existing.Status == CourseMeetingStatus.Completed)
            {
                existing.CourseDeliveryId = item.CourseDeliveryId;
                existing.RoomId = item.RoomId;
                existing.LecturerId = item.LecturerId;
                existing.DeliveryModeId = item.DeliveryModeId;
                existing.TimeGridId = item.TimeGridId;
                existing.StartAt = item.StartAt;
                existing.EndAt = item.EndAt;
                existing.Status = CourseMeetingStatus.Completed;
                continue;
            }

            if (existing.Status == CourseMeetingStatus.Cancelled)
            {
                throw new InvalidOperationException($"Odwolane spotkanie {item.Id} nie może być przywracane tą operacją.");
            }

            if (ShouldCreateRescheduleHistory(existing, item))
            {
                existing.Status = CourseMeetingStatus.Rescheduled;
                existing.ChangeReason = item.ChangeReason;

                var successor = new CourseMeeting
                {
                    CourseId = item.CourseId,
                    CourseDeliveryId = item.CourseDeliveryId,
                    RoomId = item.RoomId,
                    LecturerId = item.LecturerId,
                    DeliveryModeId = item.DeliveryModeId,
                    TimeGridId = item.TimeGridId,
                    StartAt = item.StartAt,
                    EndAt = item.EndAt,
                    Status = CourseMeetingStatus.Scheduled,
                    CancellationReason = string.Empty,
                    ChangeReason = string.Empty,
                    RescheduledFromMeetingId = existing.Id,
                    Topic = existing.Topic,
                    Notes = existing.Notes
                };
                Context.CourseMeetings.Add(successor);
                continue;
            }

            existing.CourseDeliveryId = item.CourseDeliveryId;
            existing.RoomId = item.RoomId;
            existing.LecturerId = item.LecturerId;
            existing.DeliveryModeId = item.DeliveryModeId;
            existing.TimeGridId = item.TimeGridId;
            existing.StartAt = item.StartAt;
            existing.EndAt = item.EndAt;
            existing.Status = CourseMeetingStatus.Scheduled;
            existing.CancellationReason = string.Empty;
            existing.ChangeReason = string.Empty;
        }

        await Context.SaveChangesAsync();
        await transaction.CommitAsync();
    }

    private static bool ShouldCreateRescheduleHistory(CourseMeeting existing, ScheduleMeetingSaveItemDto item)
    {
        if (existing.Status != CourseMeetingStatus.Scheduled)
        {
            return false;
        }

        return existing.StartAt != item.StartAt
               || existing.EndAt != item.EndAt
               || existing.RoomId != item.RoomId
               || existing.LecturerId != item.LecturerId
               || existing.CourseDeliveryId != item.CourseDeliveryId;
    }

    private static IQueryable<ScheduleOverlapMeetingDto> ProjectToOverlapMeetingDto(
        IQueryable<CourseMeeting> query)
    {
        return query.Select(m => new ScheduleOverlapMeetingDto
        {
            Id = m.Id,
            CourseId = m.CourseId,
            CourseCode = m.Course != null ? m.Course.Code : string.Empty,
            CourseTitle = m.Course != null && m.Course.Subject != null ? m.Course.Subject.Title : string.Empty,
            CourseDeliveryFormName = m.CourseDelivery != null && m.CourseDelivery.CourseDeliveryForm != null
                ? m.CourseDelivery.CourseDeliveryForm.Name
                : string.Empty,
            CourseDeliveryId = m.CourseDeliveryId,
            RoomId = m.RoomId,
            RoomAllowsConcurrentMeetings = m.Room != null && m.Room.AllowsConcurrentMeetings,
            RoomCapacity = m.Room != null ? m.Room.Capacity : 0,
            LecturerId = m.LecturerId,
            StartAt = m.StartAt,
            EndAt = m.EndAt,
            Status = (int)m.Status,
            CourseDefaultDeliveryModeName = m.Course != null && m.Course.DefaultDeliveryMode != null
                ? m.Course.DefaultDeliveryMode.Name
                : string.Empty
        });
    }

    private IQueryable<ScheduleMeetingDto> ProjectToScheduleMeetingDto(IQueryable<CourseMeeting> query)
    {
        return query.Select(m => new ScheduleMeetingDto
        {
            Id = m.Id,
            CourseId = m.CourseId,
            CourseCode = m.Course != null ? m.Course.Code : string.Empty,
            CourseTitle = m.Course != null && m.Course.Subject != null ? m.Course.Subject.Title : string.Empty,
            CourseDeliveryId = m.CourseDeliveryId,
            CourseDeliveryFormName = m.CourseDelivery != null && m.CourseDelivery.CourseDeliveryForm != null
                ? m.CourseDelivery.CourseDeliveryForm.Name
                : string.Empty,
            RoomId = m.RoomId,
            RoomName = m.Room != null ? m.Room.Name : string.Empty,
            LecturerId = m.LecturerId,
            LecturerFullName = m.Lecturer != null
                ? (m.Lecturer.FirstName + " " + m.Lecturer.LastName).Trim()
                : string.Empty,
            DeliveryModeId = m.DeliveryModeId,
            DeliveryModeName = m.DeliveryMode != null ? m.DeliveryMode.Name : string.Empty,
            TimeGridId = m.TimeGridId,
            TimeGridName = m.TimeGrid != null ? m.TimeGrid.Name : string.Empty,
            StartAt = m.StartAt,
            EndAt = m.EndAt,
            Status = (int)m.Status,
            CancellationReason = m.CancellationReason,
            ChangeReason = m.ChangeReason,
            RescheduledFromMeetingId = m.RescheduledFromMeetingId,
            Topic = m.Topic,
            Notes = m.Notes
        });
    }
}
