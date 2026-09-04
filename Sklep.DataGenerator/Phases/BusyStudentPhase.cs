using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.DataGenerator.Bulk;
using Sklep.DataGenerator.Support;

namespace Sklep.DataGenerator.Phases;

/// <summary>
/// Tworzy latwego do znalezienia studenta i zapisuje go na 20 kursach fillu,
/// zeby w Harmonogramie (filtr Student) byl pelny tydzien spotkan.
/// </summary>
internal static class BusyStudentPhase
{
    public const string StudentNumber = "HARM-0001";
    public const string UserId = "user-harm-0001";
    public const string FirstName = "Anna";
    public const string LastName = "Harmonogram";
    public const int CourseCount = 20;

    /// <summary>
    /// Zapisuje istniejacego studenta (po e-mailu) na N kursach semestru z grupa "Grupa 1".
    /// Preferuje kursy fillu K-S{{id}}-*, a gdy ich brak - dowolne z najwieksza liczba spotkan.
    /// </summary>
    public static void EnrollExistingStudent(
        SklepDbContext dbContext,
        BulkWriter writer,
        Fake fake,
        Semester semester,
        string email,
        int courseCount)
    {
        if (courseCount <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(courseCount), "Liczba kursow musi byc > 0.");
        }

        var normalizedEmail = email.Trim();
        var user = dbContext.Users.AsNoTracking().IgnoreQueryFilters()
            .FirstOrDefault(item => item.Email == normalizedEmail || item.UserName == normalizedEmail)
            ?? throw new InvalidOperationException($"Nie znaleziono uzytkownika '{normalizedEmail}'.");

        var student = dbContext.StudentProfiles.AsNoTracking().IgnoreQueryFilters()
            .FirstOrDefault(profile => profile.UserId == user.Id)
            ?? throw new InvalidOperationException(
                $"Uzytkownik '{normalizedEmail}' nie ma profilu studenta.");

        var prefix = FillSemesterPhase.CourseCodePrefix(semester.Id);
        var createdAt = DateTime.UtcNow;

        var groupIds = ResolveCourseGroups(dbContext, semester.Id, prefix, courseCount);
        if (groupIds.Count == 0)
        {
            throw new InvalidOperationException(
                $"Brak kursow z grupa 'Grupa 1' w semestrze '{semester.Name}'.");
        }

        RemoveExistingAssignmentsInSemester(dbContext, user.Id, semester.Id);

        var nextEnrollmentId = (dbContext.Enrollments.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1;
        var nextMemberId = (dbContext.CourseGroupMembers.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1;

        var enrollments = new List<Enrollment>(groupIds.Count);
        var members = new List<CourseGroupMember>(groupIds.Count);

        for (var index = 0; index < groupIds.Count; index++)
        {
            var group = groupIds[index];
            var enrollmentId = nextEnrollmentId + index;

            var enrollment = new Enrollment
            {
                Id = enrollmentId,
                UserId = user.Id,
                CourseId = group.CourseId,
                OrderItemId = null,
                Source = EnrollmentSource.Purchased,
                StudentStudyPlanId = null,
                Status = EnrollmentStatus.Active,
                ProgressPercentage = 0,
                ActivatedAt = createdAt,
                CompletedAt = null,
                ExpiresAt = null
            };
            fake.Stamp(enrollment, createdAt);
            enrollments.Add(enrollment);

            var member = new CourseGroupMember
            {
                Id = nextMemberId + index,
                CourseGroupId = group.Id,
                StudentProfileId = student.Id,
                UserId = user.Id,
                EnrollmentId = enrollmentId,
                IsActive = true,
                Source = CourseGroupMemberSource.Enrollment,
                ImportedFromStudentGroup = false,
                ExcludedFromStudentGroupSync = true,
                ExcludedFromEnrollmentSync = false
            };
            fake.Stamp(member, createdAt);
            members.Add(member);
        }

        writer.Write(enrollments, $"Enrollments ({normalizedEmail})");
        writer.Write(members, $"CourseGroupMembers ({normalizedEmail})");

        var courseIds = groupIds.Select(group => group.CourseId).ToList();
        var meetingCount = dbContext.CourseMeetings.IgnoreQueryFilters()
            .Count(meeting => courseIds.Contains(meeting.CourseId) && !meeting.IsDeleted);
        var codes = dbContext.Courses.AsNoTracking().IgnoreQueryFilters()
            .Where(course => courseIds.Contains(course.Id))
            .OrderBy(course => course.Code)
            .Select(course => course.Code)
            .ToList();

        Console.WriteLine(
            $"""
               zapis studenta:
                 email    : {normalizedEmail}
                 album    : {student.StudentNumber}
                 semestr  : {semester.Name} (id {semester.Id})
                 kursy    : {groupIds.Count} ({codes.First()} — {codes.Last()})
                 spotkania: {meetingCount:N0}
            """);
    }

    private sealed record CourseGroupRef(int Id, int CourseId);

    private static List<CourseGroupRef> ResolveCourseGroups(
        SklepDbContext dbContext,
        int semesterId,
        string fillPrefix,
        int courseCount)
    {
        var fillGroups = dbContext.CourseGroups.AsNoTracking().IgnoreQueryFilters()
            .Where(group =>
                group.Name == "Grupa 1" &&
                !group.IsDeleted &&
                group.Course!.SemesterId == semesterId &&
                !group.Course.IsDeleted &&
                group.Course.Code.StartsWith(fillPrefix))
            .OrderBy(group => group.Course!.Code)
            .Select(group => new CourseGroupRef(group.Id, group.CourseId))
            .Take(courseCount)
            .ToList();

        if (fillGroups.Count >= courseCount)
        {
            return fillGroups;
        }

        // Semestr bez fillu K-S*: dowolne kursy z Grupa 1 (maja juz wygenerowane spotkania).
        return dbContext.CourseGroups.AsNoTracking().IgnoreQueryFilters()
            .Where(group =>
                group.Name == "Grupa 1" &&
                !group.IsDeleted &&
                group.Course!.SemesterId == semesterId &&
                !group.Course.IsDeleted)
            .OrderBy(group => group.Course!.Code)
            .Select(group => new CourseGroupRef(group.Id, group.CourseId))
            .Take(courseCount)
            .ToList();
    }

    private static void RemoveExistingAssignmentsInSemester(
        SklepDbContext dbContext,
        string userId,
        int semesterId)
    {
        dbContext.Database.ExecuteSqlInterpolated(
            $"""
             DELETE m
             FROM CourseGroupMembers m
             INNER JOIN CourseGroups g ON g.Id = m.CourseGroupId
             INNER JOIN Courses c ON c.Id = g.CourseId
             WHERE m.UserId = {userId}
               AND c.SemesterId = {semesterId};

             DELETE e
             FROM Enrollments e
             INNER JOIN Courses c ON c.Id = e.CourseId
             WHERE e.UserId = {userId}
               AND c.SemesterId = {semesterId};
             """);
    }

    public static void Run(
        SklepDbContext dbContext,
        BulkWriter writer,
        Fake fake,
        Semester semester)
    {
        var prefix = FillSemesterPhase.CourseCodePrefix(semester.Id);
        var createdAt = DateTime.UtcNow;

        var courseIds = dbContext.Courses.AsNoTracking().IgnoreQueryFilters()
            .Where(course => course.SemesterId == semester.Id && course.Code.StartsWith(prefix))
            .OrderBy(course => course.Code)
            .Select(course => course.Id)
            .Take(CourseCount)
            .ToList();

        if (courseIds.Count == 0)
        {
            throw new InvalidOperationException(
                $"Brak kursow {prefix}* w semestrze '{semester.Name}'. " +
                "Najpierw uruchom --fill-semester.");
        }

        var groupIds = dbContext.CourseGroups.AsNoTracking().IgnoreQueryFilters()
            .Where(group => courseIds.Contains(group.CourseId) && group.Name == "Grupa 1")
            .OrderBy(group => group.CourseId)
            .Select(group => new { group.Id, group.CourseId })
            .ToList();

        if (groupIds.Count == 0)
        {
            throw new InvalidOperationException(
                $"Kursy {prefix}* nie maja grupy 'Grupa 1' - nie mozna zapisac studenta.");
        }

        var student = EnsureStudent(dbContext, writer, fake, createdAt);
        RemoveExistingAssignments(dbContext, student.UserId, semester.Id, prefix);

        var nextEnrollmentId = (dbContext.Enrollments.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1;
        var nextMemberId = (dbContext.CourseGroupMembers.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1;

        var enrollments = new List<Enrollment>(groupIds.Count);
        var members = new List<CourseGroupMember>(groupIds.Count);

        for (var index = 0; index < groupIds.Count; index++)
        {
            var group = groupIds[index];
            var enrollmentId = nextEnrollmentId + index;

            var enrollment = new Enrollment
            {
                Id = enrollmentId,
                UserId = student.UserId,
                CourseId = group.CourseId,
                OrderItemId = null,
                Source = EnrollmentSource.StudyPlan,
                StudentStudyPlanId = null,
                Status = EnrollmentStatus.Active,
                ProgressPercentage = 0,
                ActivatedAt = createdAt,
                CompletedAt = null,
                ExpiresAt = null
            };
            fake.Stamp(enrollment, createdAt);
            enrollments.Add(enrollment);

            var member = new CourseGroupMember
            {
                Id = nextMemberId + index,
                CourseGroupId = group.Id,
                StudentProfileId = student.Id,
                UserId = student.UserId,
                EnrollmentId = enrollmentId,
                IsActive = true,
                Source = CourseGroupMemberSource.Enrollment,
                ImportedFromStudentGroup = false,
                ExcludedFromStudentGroupSync = true,
                ExcludedFromEnrollmentSync = false
            };
            fake.Stamp(member, createdAt);
            members.Add(member);
        }

        writer.Write(enrollments, "Enrollments (student Harmonogram)");
        writer.Write(members, "CourseGroupMembers (student Harmonogram)");

        var firstCourseId = courseIds[0];
        var lastCourseId = courseIds[^1];
        var meetingCount = dbContext.CourseMeetings.IgnoreQueryFilters()
            .Count(meeting => courseIds.Contains(meeting.CourseId));
        var firstCode = dbContext.Courses.IgnoreQueryFilters()
            .Where(course => course.Id == firstCourseId)
            .Select(course => course.Code)
            .First();
        var lastCode = dbContext.Courses.IgnoreQueryFilters()
            .Where(course => course.Id == lastCourseId)
            .Select(course => course.Code)
            .First();

        Console.WriteLine(
            $"""
               student Harmonogramu:
                 album    : {StudentNumber}
                 nazwisko : {FirstName} {LastName}
                 kursy    : {groupIds.Count} ({firstCode} — {lastCode})
                 spotkania: {meetingCount:N0} (ok. {meetingCount / Math.Max(FillSemesterPhase.TeachingWeeks, 1)} / tydzien)
               W Harmonogramie: filtr Student -> '{LastName}' albo '{StudentNumber}', potem Pokaż harmonogram.
            """);
    }

    private static StudentProfile EnsureStudent(
        SklepDbContext dbContext,
        BulkWriter writer,
        Fake fake,
        DateTime createdAt)
    {
        var existing = dbContext.StudentProfiles.IgnoreQueryFilters()
            .AsNoTracking()
            .FirstOrDefault(profile => profile.StudentNumber == StudentNumber);

        if (existing is not null)
        {
            return existing;
        }

        var roleId = dbContext.Roles.IgnoreQueryFilters()
            .Where(role => role.Name == RoleNames.Student)
            .Select(role => role.Id)
            .FirstOrDefault();

        if (string.IsNullOrEmpty(roleId))
        {
            throw new InvalidOperationException("Brak roli Student - nie mozna utworzyc studenta testowego.");
        }

        var passwordHash = dbContext.Users.AsNoTracking().IgnoreQueryFilters()
            .Where(user => user.PasswordHash != null && user.PasswordHash != "")
            .Select(user => user.PasswordHash)
            .FirstOrDefault()
            ?? new Microsoft.AspNetCore.Identity.PasswordHasher<User>()
                .HashPassword(new User(), PeoplePhase.StudentPassword);

        var email = "anna.harmonogram@perf.local";
        var userName = email;
        var nextProfileId = (dbContext.StudentProfiles.IgnoreQueryFilters().Max(item => (int?)item.Id) ?? 0) + 1;

        var user = new User
        {
            Id = UserId,
            UserName = userName,
            NormalizedUserName = userName.ToUpperInvariant(),
            Email = email,
            NormalizedEmail = email.ToUpperInvariant(),
            EmailConfirmed = true,
            PasswordHash = passwordHash,
            SecurityStamp = "harm-security-0001",
            ConcurrencyStamp = "harm-concurrency-0001",
            PhoneNumber = "500100200",
            PhoneNumberConfirmed = false,
            TwoFactorEnabled = false,
            LockoutEnd = null,
            LockoutEnabled = true,
            AccessFailedCount = 0,
            IsActive = true,
            LastLoginAt = null,
            CreateDatetimeAt = createdAt,
            IsDeleted = false
        };

        var profile = new StudentProfile
        {
            Id = nextProfileId,
            UserId = UserId,
            StudentNumber = StudentNumber,
            FirstName = FirstName,
            MiddleName = string.Empty,
            LastName = LastName,
            Pesel = "85010101234",
            BirthDate = new DateOnly(1998, 3, 12),
            ContactPhoneNumber = "500100200",
            ContactEmail = email,
            InstitutionalEmail = "anna.harmonogram@uczelnia.perf.local",
            InstitutionalAccountProvisioningStatus = InstitutionalAccountProvisioningStatus.NotRequired,
            StudyMode = StudyMode.Stationary,
            Status = StudentStatus.Active,
            CurrentSemesterNumber = 1,
            Notes = "Student testowy Harmonogramu - 20 kursow fillu."
        };
        fake.Stamp(profile, createdAt);

        writer.Write([user], "AspNetUsers (student Harmonogram)");
        writer.Write(
            [new UserRole { UserId = UserId, RoleId = roleId }],
            "AspNetUserRoles (student Harmonogram)");
        writer.Write([profile], "StudentProfiles (student Harmonogram)");

        return profile;
    }

    private static void RemoveExistingAssignments(
        SklepDbContext dbContext,
        string userId,
        int semesterId,
        string courseCodePrefix)
    {
        dbContext.Database.ExecuteSqlInterpolated(
            $"""
             DELETE m
             FROM CourseGroupMembers m
             INNER JOIN CourseGroups g ON g.Id = m.CourseGroupId
             INNER JOIN Courses c ON c.Id = g.CourseId
             WHERE m.UserId = {userId}
               AND c.SemesterId = {semesterId}
               AND c.Code LIKE {courseCodePrefix + "%"};

             DELETE e
             FROM Enrollments e
             INNER JOIN Courses c ON c.Id = e.CourseId
             WHERE e.UserId = {userId}
               AND c.SemesterId = {semesterId}
               AND c.Code LIKE {courseCodePrefix + "%"};
             """);
    }
}
