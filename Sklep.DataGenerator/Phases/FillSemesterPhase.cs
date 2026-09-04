using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.DataGenerator.Bulk;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Doklada kursy, realizacje i spotkania do istniejacego semestru bez czyszczenia bazy.
/// Przeznaczone do wypelnienia recznie dodanego semestru (np. Zimowy 2026/2027)
/// masa danych pod test Harmonogramu.
/// </summary>
internal static class FillSemesterPhase
{
    /// <summary>
    /// Oferty w jednym ogromnym semestrze. Przy ~200 tys. studentow, ~6 kursach na osobe
    /// i grupach po 50 osob wychodzi ok. 12 tys. kursow (wyklad + cwiczenia).
    /// </summary>
    public const int DefaultExtraCourses = 12_000;

    public const int DeliveriesPerCourse = 2;

    /// <summary>Tygodnie dydaktyczne semestru zimowego (pazdziernik-styczen), bez sesji.</summary>
    public const int TeachingWeeks = 15;

    public const int GroupsPerCourse = 2;

    public const int MeetingMinutes = 90;

    public static long PlannedMeetings(int extraCourses, int teachingWeeks) =>
        (long)extraCourses * DeliveriesPerCourse * teachingWeeks;

    public static void Run(
        SklepDbContext dbContext,
        BulkWriter writer,
        Fake fake,
        Semester semester,
        int extraCourses,
        DatabaseMaintenance maintenance)
    {
        var prefix = CourseCodePrefix(semester.Id);
        var existingGenerated = dbContext.Courses.IgnoreQueryFilters()
            .Count(course =>
                course.SemesterId == semester.Id &&
                (course.Code.StartsWith(prefix) || course.Code.StartsWith("K-W")));

        if (existingGenerated > 0)
        {
            Console.WriteLine(
                $"   usuwam poprzedni fill: {existingGenerated:N0} kursow {prefix}* i ich spotkania");
            maintenance.DeleteGeneratedSemesterFill(semester.Id, prefix);
            dbContext.ChangeTracker.Clear();
        }

        var ids = ReadExistingIds(dbContext, semester.Id);

        if (ids.SubjectIds.Length == 0 || ids.LecturerIds.Length == 0 || ids.RoomIds.Length == 0
            || ids.DeliveryModeIds.Length == 0)
        {
            throw new InvalidOperationException(
                "Brak slownikow (przedmioty, prowadzacy, sale albo tryby) - nie mozna wypelnic semestru.");
        }

        var teachingWeeks = TeachingWeeksInSemester(semester);
        var createdAt = semester.StartDate.AddMonths(-1);
        var firstMonday = FirstTeachingMonday(semester.StartDate);

        Console.WriteLine(
            $"""
               semestr            : {semester.Name} (id {semester.Id})
               zakres             : {semester.StartDate:yyyy-MM-dd} — {semester.EndDate:yyyy-MM-dd}
               pierwszy poniedzialek: {firstMonday:yyyy-MM-dd}
               tygodnie dydaktyczne: {teachingWeeks}
               nowe kursy         : {extraCourses:N0} (od id {ids.NextCourseId})
               nowe realizacje    : {extraCourses * DeliveriesPerCourse:N0}
               nowe spotkania     : {PlannedMeetings(extraCourses, teachingWeeks):N0} (od id {ids.NextMeetingId})
            """);

        writer.Write(Courses(ids, fake, semester, extraCourses, teachingWeeks, createdAt), "Courses");
        writer.Write(Deliveries(ids, fake, extraCourses, teachingWeeks, createdAt), "CourseDeliveries");
        writer.Write(DeliveryLecturers(ids, fake, extraCourses, createdAt), "CourseDeliveryLecturers");
        writer.Write(CourseGroups(ids, fake, extraCourses, createdAt), "CourseGroups");
        writer.Write(CourseGroupStudentGroups(ids, fake, extraCourses, createdAt), "CourseGroupStudentGroups");
        writer.Write(TimeGridRanges(ids, fake, semester, createdAt), "TimeGridSemesterRanges");
        writer.Write(Meetings(ids, fake, semester, extraCourses, teachingWeeks, firstMonday), "CourseMeetings");
    }

    public static string CourseCodePrefix(int semesterId) => $"K-S{semesterId}-";

    public static int TeachingWeeksInSemester(Semester semester)
    {
        var firstMonday = FirstTeachingMonday(semester.StartDate);
        var last = semester.EndDate.Date;
        if (last <= firstMonday)
        {
            return 1;
        }

        var weeksFit = Math.Max(1, (int)((last - firstMonday).TotalDays / 7));
        return Math.Min(TeachingWeeks, weeksFit);
    }

    private static DateTime FirstTeachingMonday(DateTime start)
    {
        var date = start.Date;
        var delta = ((int)DayOfWeek.Monday - (int)date.DayOfWeek + 7) % 7;
        return date.AddDays(delta);
    }

    private static ExistingIds ReadExistingIds(SklepDbContext dbContext, int semesterId)
    {
        var subjectDeliveries = dbContext.SubjectDeliveries.AsNoTracking().IgnoreQueryFilters()
            .Select(item => new { item.Id, item.SubjectId, item.CourseDeliveryFormId })
            .ToList()
            .GroupBy(item => item.SubjectId)
            .ToDictionary(
                group => group.Key,
                group => (IReadOnlyList<(int Id, int FormId)>)group
                    .OrderBy(item => item.Id)
                    .Select(item => (item.Id, item.CourseDeliveryFormId))
                    .ToList());

        var subjectsWithDeliveries = dbContext.Subjects.AsNoTracking().IgnoreQueryFilters()
            .Select(item => item.Id)
            .ToList()
            .Where(subjectDeliveries.ContainsKey)
            .ToArray();

        return new ExistingIds
        {
            NextCourseId = (dbContext.Courses.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1,
            NextDeliveryId = (dbContext.CourseDeliveries.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1,
            NextMeetingId = (dbContext.CourseMeetings.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1,
            NextCourseGroupId = (dbContext.CourseGroups.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1,
            NextDeliveryLecturerId =
                (dbContext.CourseDeliveryLecturers.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1,
            NextCourseGroupStudentGroupId =
                (dbContext.CourseGroupStudentGroups.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1,
            NextTimeGridRangeId =
                (dbContext.TimeGridSemesterRanges.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1,
            SubjectIds = subjectsWithDeliveries,
            SubjectDeliveries = subjectDeliveries,
            LecturerIds = dbContext.Lecturers.AsNoTracking().IgnoreQueryFilters().Select(item => item.Id).ToArray(),
            RoomIds = dbContext.Rooms.AsNoTracking().IgnoreQueryFilters().Select(item => item.Id).ToArray(),
            DeliveryModeIds = dbContext.DeliveryModes.AsNoTracking().IgnoreQueryFilters().Select(item => item.Id).ToArray(),
            TimeGridIds = dbContext.TimeGrids.AsNoTracking().IgnoreQueryFilters().Select(item => item.Id).ToArray(),
            StudentGroupIds = dbContext.StudentGroups.AsNoTracking().IgnoreQueryFilters()
                .Where(item => item.IsActive)
                .Select(item => item.Id)
                .ToArray(),
            TimeGridsWithRange = dbContext.TimeGridSemesterRanges.AsNoTracking().IgnoreQueryFilters()
                .Where(item => item.SemesterId == semesterId)
                .Select(item => item.TimeGridId)
                .ToHashSet()
        };
    }

    private static IEnumerable<Course> Courses(
        ExistingIds ids,
        Fake fake,
        Semester semester,
        int extraCourses,
        int teachingWeeks,
        DateTime createdAt)
    {
        var prefix = CourseCodePrefix(semester.Id);

        for (var index = 0; index < extraCourses; index++)
        {
            var courseId = ids.NextCourseId + index;
            var entity = new Course
            {
                Id = courseId,
                SubjectId = ids.SubjectIds[index % ids.SubjectIds.Length],
                SemesterId = semester.Id,
                MainLecturerId = ids.LecturerIds[index % ids.LecturerIds.Length],
                Code = $"{prefix}{index + 1:D6}",
                IsActive = true,
                Status = CourseStatus.InProgress,
                IsPromoted = index % 50 == 0,
                Price = 450m + index % 40 * 25m,
                Capacity = 80,
                EnrollmentStartAt = semester.EnrollmentStartAt,
                EnrollmentEndAt = semester.EnrollmentEndAt,
                StartDate = semester.StartDate,
                EndDate = semester.EndDate,
                IsCertified = true,
                IsTranscriptAvailable = true,
                IsSubsidized = false,
                TotalDurationMinutes = teachingWeeks * DeliveriesPerCourse * MeetingMinutes,
                DefaultLocation = fake.City(),
                ImageUrl = null,
                DefaultDeliveryModeId = ids.DeliveryModeIds[index % ids.DeliveryModeIds.Length]
            };
            fake.Stamp(entity, createdAt);
            yield return entity;
        }
    }

    private static IEnumerable<CourseDelivery> Deliveries(
        ExistingIds ids,
        Fake fake,
        int extraCourses,
        int teachingWeeks,
        DateTime createdAt)
    {
        for (var index = 0; index < extraCourses; index++)
        {
            var courseId = ids.NextCourseId + index;
            var subjectId = ids.SubjectIds[index % ids.SubjectIds.Length];
            var subjectSlots = ids.SubjectDeliveries[subjectId];

            for (var slot = 0; slot < DeliveriesPerCourse; slot++)
            {
                var subjectDelivery = subjectSlots[slot % subjectSlots.Count];
                var entity = new CourseDelivery
                {
                    Id = DeliveryId(ids, index, slot),
                    CourseId = courseId,
                    SubjectDeliveryId = subjectDelivery.Id,
                    CourseDeliveryFormId = subjectDelivery.FormId,
                    DurationMinutes = teachingWeeks * MeetingMinutes,
                    SortOrder = slot + 1
                };
                fake.Stamp(entity, createdAt);
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseDeliveryLecturer> DeliveryLecturers(
        ExistingIds ids,
        Fake fake,
        int extraCourses,
        DateTime createdAt)
    {
        var lecturerRowId = ids.NextDeliveryLecturerId;

        for (var index = 0; index < extraCourses; index++)
        {
            for (var slot = 0; slot < DeliveriesPerCourse; slot++)
            {
                var entity = new CourseDeliveryLecturer
                {
                    Id = lecturerRowId++,
                    CourseDeliveryId = DeliveryId(ids, index, slot),
                    LecturerId = ids.LecturerIds[(index * DeliveriesPerCourse + slot) % ids.LecturerIds.Length],
                    SortOrder = 1
                };
                fake.Stamp(entity, createdAt);
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseGroup> CourseGroups(
        ExistingIds ids,
        Fake fake,
        int extraCourses,
        DateTime createdAt)
    {
        for (var index = 0; index < extraCourses; index++)
        {
            var courseId = ids.NextCourseId + index;

            for (var slot = 0; slot < GroupsPerCourse; slot++)
            {
                var entity = new CourseGroup
                {
                    Id = CourseGroupId(ids, index, slot),
                    CourseId = courseId,
                    Name = $"Grupa {slot + 1}",
                    IsActive = true
                };
                fake.Stamp(entity, createdAt);
                yield return entity;
            }
        }
    }

    private static IEnumerable<CourseGroupStudentGroup> CourseGroupStudentGroups(
        ExistingIds ids,
        Fake fake,
        int extraCourses,
        DateTime createdAt)
    {
        if (ids.StudentGroupIds.Length == 0)
        {
            yield break;
        }

        var linkId = ids.NextCourseGroupStudentGroupId;

        for (var index = 0; index < extraCourses * GroupsPerCourse; index++)
        {
            var entity = new CourseGroupStudentGroup
            {
                Id = linkId++,
                CourseGroupId = ids.NextCourseGroupId + index,
                StudentGroupId = ids.StudentGroupIds[index % ids.StudentGroupIds.Length]
            };
            fake.Stamp(entity, createdAt);
            yield return entity;
        }
    }

    private static IEnumerable<TimeGridSemesterRange> TimeGridRanges(
        ExistingIds ids,
        Fake fake,
        Semester semester,
        DateTime createdAt)
    {
        var rangeId = ids.NextTimeGridRangeId;
        var start = DateOnly.FromDateTime(semester.StartDate);
        var end = DateOnly.FromDateTime(semester.EndDate);

        foreach (var gridId in ids.TimeGridIds)
        {
            if (ids.TimeGridsWithRange.Contains(gridId))
            {
                continue;
            }

            var entity = new TimeGridSemesterRange
            {
                Id = rangeId++,
                TimeGridId = gridId,
                SemesterId = semester.Id,
                StartDate = start,
                EndDate = end,
                IncludedDates = string.Empty,
                Name = semester.Name,
                Priority = 0,
                IsActive = true
            };
            fake.Stamp(entity, createdAt);
            yield return entity;
        }
    }

    private static IEnumerable<CourseMeeting> Meetings(
        ExistingIds ids,
        Fake fake,
        Semester semester,
        int extraCourses,
        int teachingWeeks,
        DateTime firstMonday)
    {
        var meetingId = ids.NextMeetingId;
        var stampedAt = semester.StartDate.AddDays(-7);
        var timeGridCount = ids.TimeGridIds.Length;

        for (var index = 0; index < extraCourses; index++)
        {
            var courseId = ids.NextCourseId + index;

            for (var slot = 0; slot < DeliveriesPerCourse; slot++)
            {
                var deliveryId = DeliveryId(ids, index, slot);
                var weekdayOffset = (index + slot) % 5;
                var hour = 8 + (index / 5 + slot) % 6 * 2;

                for (var week = 0; week < teachingWeeks; week++)
                {
                    var startAt = firstMonday
                        .AddDays(week * 7 + weekdayOffset)
                        .AddHours(hour);

                    if (startAt.AddMinutes(MeetingMinutes) > semester.EndDate)
                    {
                        break;
                    }

                    var currentMeetingId = meetingId++;
                    var cancelled = week % 20 == 0 && index % 17 == 0;
                    var entity = new CourseMeeting
                    {
                        Id = currentMeetingId,
                        CourseId = courseId,
                        CourseDeliveryId = deliveryId,
                        RoomId = ids.RoomIds[currentMeetingId % ids.RoomIds.Length],
                        LecturerId = ids.LecturerIds[(index + slot) % ids.LecturerIds.Length],
                        StartAt = DateTime.SpecifyKind(startAt, DateTimeKind.Utc),
                        EndAt = DateTime.SpecifyKind(startAt.AddMinutes(MeetingMinutes), DateTimeKind.Utc),
                        DeliveryModeId = ids.DeliveryModeIds[week % ids.DeliveryModeIds.Length],
                        TimeGridId = week % 3 == 0 && timeGridCount > 0
                            ? ids.TimeGridIds[week % timeGridCount]
                            : null,
                        Status = cancelled
                            ? CourseMeetingStatus.Cancelled
                            : CourseMeetingStatus.Scheduled,
                        CancellationReason = cancelled ? "Nieobecnosc prowadzacego" : string.Empty,
                        ChangeReason = string.Empty,
                        RescheduledFromMeetingId = null,
                        Topic = $"Temat {week + 1}",
                        Notes = string.Empty
                    };
                    fake.Stamp(entity, stampedAt);
                    yield return entity;
                }
            }
        }
    }

    private static int DeliveryId(ExistingIds ids, int courseIndex, int slot) =>
        ids.NextDeliveryId + courseIndex * DeliveriesPerCourse + slot;

    private static int CourseGroupId(ExistingIds ids, int courseIndex, int slot) =>
        ids.NextCourseGroupId + courseIndex * GroupsPerCourse + slot;

    private sealed class ExistingIds
    {
        public int NextCourseId { get; init; }
        public int NextDeliveryId { get; init; }
        public int NextMeetingId { get; init; }
        public int NextCourseGroupId { get; init; }
        public int NextDeliveryLecturerId { get; init; }
        public int NextCourseGroupStudentGroupId { get; init; }
        public int NextTimeGridRangeId { get; init; }
        public required int[] SubjectIds { get; init; }
        public required IReadOnlyDictionary<int, IReadOnlyList<(int Id, int FormId)>> SubjectDeliveries { get; init; }
        public required int[] LecturerIds { get; init; }
        public required int[] RoomIds { get; init; }
        public required int[] DeliveryModeIds { get; init; }
        public required int[] TimeGridIds { get; init; }
        public required int[] StudentGroupIds { get; init; }
        public required HashSet<int> TimeGridsWithRange { get; init; }
    }
}
