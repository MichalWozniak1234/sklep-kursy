using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models;
using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Infrastructure.Repositories;

public class ScheduleRepository : BaseRepository, IScheduleRepository
{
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

    public async Task<IList<ScheduleCourseListItemDto>> GetCoursesBySemesterAsync(int semesterId)
    {
        var courses = await Context.Courses
            .AsNoTracking()
            .Where(c => c.SemesterId == semesterId)
            .OrderBy(c => c.Code)
            .Select(c => new ScheduleCourseListItemDto
            {
                Id = c.Id,
                Code = c.Code,
                SubjectTitle = c.Subject != null ? c.Subject.Title : string.Empty,
                SemesterId = c.SemesterId,
                SemesterName = c.Semester != null ? c.Semester.Name : string.Empty,
                DeliveryModeId = c.DefaultDeliveryModeId,
                DeliveryModeName = c.DefaultDeliveryMode != null ? c.DefaultDeliveryMode.Name : string.Empty,
                HasMissingHours = false,
            })
            .ToListAsync();

        if (courses.Count == 0)
        {
            return courses;
        }

        var courseIds = courses.Select(c => c.Id).ToList();

        var deliveries = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(d => courseIds.Contains(d.CourseId))
            .Select(d => new { d.CourseId, d.Id, d.DurationMinutes })
            .ToListAsync();

        var meetings = await Context.CourseMeetings
            .AsNoTracking()
            .Where(m => courseIds.Contains(m.CourseId))
            .Where(m => m.Status == CourseMeetingStatus.Scheduled || m.Status == CourseMeetingStatus.Completed)
            .Select(m => new { m.CourseDeliveryId, m.StartAt, m.EndAt })
            .ToListAsync();

        var plannedMinutesByDelivery = meetings
            .GroupBy(m => m.CourseDeliveryId)
            .ToDictionary(
                group => group.Key,
                group => group.Sum(m => (int)Math.Max(0, (m.EndAt - m.StartAt).TotalMinutes)));

        var scheduleLessonHourMinutes = await _scheduleSettingsProvider.GetLessonHourMinutesAsync();

        var missingHoursByCourse = deliveries
            .GroupBy(d => d.CourseId)
            .ToDictionary(
                group => group.Key,
                group => group.Any(delivery =>
                {
                    var plannedMinutes = plannedMinutesByDelivery.GetValueOrDefault(delivery.Id, 0);
                    var requiredMeetingMinutes = LessonHourConstants.ToRequiredMeetingMinutes(
                        delivery.DurationMinutes,
                        scheduleLessonHourMinutes);
                    return requiredMeetingMinutes > plannedMinutes;
                }));

        foreach (var course in courses)
        {
            course.HasMissingHours = missingHoursByCourse.GetValueOrDefault(course.Id, false);
        }

        return courses;
    }

    public Task<IList<ScheduleMeetingDto>> GetMeetingsForWeekAsync(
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

    public async Task<IList<ScheduleMeetingDto>> GetMeetingsForRangeAsync(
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

        if (courseIds is { Count: > 0 })
        {
            query = query.Where(m => courseIds.Contains(m.CourseId));
        }

        if (courseGroupIds is { Count: > 0 })
        {
            query = query.Where(m =>
                m.Course != null &&
                m.Course.CourseGroups.Any(g => courseGroupIds.Contains(g.Id)));
        }

        if (studentGroupIds is { Count: > 0 })
        {
            query = query.Where(m =>
                m.Course != null &&
                m.Course.CourseGroups.Any(g =>
                    g.StudentGroups.Any(sg => studentGroupIds.Contains(sg.StudentGroupId))));
        }

        if (studentProfileIds is { Count: > 0 })
        {
            query = query.Where(m =>
                m.Course != null &&
                m.Course.CourseGroups.Any(g =>
                    g.Members.Any(member =>
                        member.IsActive &&
                        member.StudentProfileId.HasValue &&
                        studentProfileIds.Contains(member.StudentProfileId.Value))));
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

        return await ProjectToScheduleMeetingDto(query.OrderBy(m => m.StartAt)).ToListAsync();
    }

    public async Task<IList<ScheduleMeetingDto>> GetMeetingsForCourseAsync(int courseId)
    {
        return await ProjectToScheduleMeetingDto(
                Context.CourseMeetings
                    .AsNoTracking()
                    .Where(m => m.CourseId == courseId)
                    .OrderBy(m => m.StartAt))
            .ToListAsync();
    }

    public async Task<ScheduleMeetingDto?> GetMeetingAsync(int meetingId)
    {
        return await ProjectToScheduleMeetingDto(
                Context.CourseMeetings
                    .AsNoTracking()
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

    public async Task<IList<ScheduleOverlapMeetingDto>> GetOverlapMeetingsInWindowAsync(
        int semesterId,
        DateTime windowStartUtc,
        DateTime windowEndUtc)
    {
        return await Context.CourseMeetings
            .AsNoTracking()
            .Where(m => m.Course != null && m.Course.SemesterId == semesterId)
            .Where(m => m.Status != CourseMeetingStatus.Cancelled && m.Status != CourseMeetingStatus.Rescheduled)
            .Where(m => m.StartAt < windowEndUtc && m.EndAt > windowStartUtc)
            .Select(m => new ScheduleOverlapMeetingDto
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
            })
            .ToListAsync();
    }

    public async Task<IList<ScheduleOverlapMeetingDto>> GetSemesterMeetingsOverlapSnapshotAsync(int semesterId)
    {
        return await Context.CourseMeetings
            .AsNoTracking()
            .Where(m => m.Course != null && m.Course.SemesterId == semesterId)
            .Select(m => new ScheduleOverlapMeetingDto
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
            .Select(m => new { m.CourseGroup!.CourseId, m.CourseGroupId })
            .ToListAsync();

        return members
            .GroupBy(m => m.CourseId)
            .ToDictionary(
                g => g.Key,
                g => g.GroupBy(x => x.CourseGroupId).Select(cg => cg.Count()).DefaultIfEmpty(0).Max());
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

        foreach (var deleteId in request.DeletedMeetingIds.Distinct())
        {
            var toDelete = await Context.CourseMeetings.FirstOrDefaultAsync(m => m.Id == deleteId);
            if (toDelete is null)
            {
                continue;
            }

            if (!await CourseBelongsToSemesterAsync(toDelete.CourseId, request.SemesterId))
            {
                throw new InvalidOperationException($"Spotkanie {deleteId} nie należy do podanego semestru.");
            }

            toDelete.IsDeleted = true;
        }

        foreach (var item in request.Meetings)
        {
            if (!await CourseBelongsToSemesterAsync(item.CourseId, request.SemesterId))
            {
                throw new InvalidOperationException($"Kurs {item.CourseId} nie należy do semestru {request.SemesterId}.");
            }

            if (!await CourseDeliveryBelongsToCourseAsync(item.CourseDeliveryId, item.CourseId))
            {
                throw new InvalidOperationException(
                    $"Forma realizacji {item.CourseDeliveryId} nie należy do kursu {item.CourseId}.");
            }

            if (!await LecturerBelongsToCourseDeliveryAsync(item.LecturerId, item.CourseDeliveryId))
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

                    if (!await CourseBelongsToSemesterAsync(source.CourseId, request.SemesterId))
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

            if (!await CourseBelongsToSemesterAsync(existing.CourseId, request.SemesterId))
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
