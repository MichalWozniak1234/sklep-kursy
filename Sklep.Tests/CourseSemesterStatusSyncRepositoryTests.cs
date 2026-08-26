using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Repositories;
using Xunit;

namespace Sklep.Tests;

public class CourseSemesterStatusSyncRepositoryTests
{
    [Fact]
    public async Task SyncStatusesBySemesterAsync_SetsPastCompletedAndFarDraft_SkipsCancelled()
    {
        await using var context = CreateContext();
        var today = DateTime.UtcNow.Date;
        var subject = SeedSubject(context);

        var past = SeedSemester(context, "Past", today.AddYears(-1), today.AddDays(-10));
        var next = SeedSemester(context, "Next", today.AddDays(20), today.AddDays(110));
        var far = SeedSemester(context, "Far", today.AddDays(140), today.AddDays(230));

        var pastCourse = SeedCourse(context, subject, past, "CRS-PAST", CourseStatus.Published);
        var cancelledPast = SeedCourse(context, subject, past, "CRS-CANC", CourseStatus.Cancelled);
        var nextCourse = SeedCourse(context, subject, next, "CRS-NEXT", CourseStatus.EnrollmentOpen);
        var farCourse = SeedCourse(context, subject, far, "CRS-FAR", CourseStatus.Published);

        await context.SaveChangesAsync();

        var repository = new CourseRepository(context);
        var result = await repository.SyncStatusesBySemesterAsync();

        Assert.Equal(1, result.CompletedCount);
        Assert.Equal(1, result.DraftCount);

        await context.Entry(pastCourse).ReloadAsync();
        await context.Entry(cancelledPast).ReloadAsync();
        await context.Entry(nextCourse).ReloadAsync();
        await context.Entry(farCourse).ReloadAsync();

        Assert.Equal(CourseStatus.Completed, pastCourse.Status);
        Assert.Equal(CourseStatus.Cancelled, cancelledPast.Status);
        Assert.Equal(CourseStatus.EnrollmentOpen, nextCourse.Status);
        Assert.Equal(CourseStatus.Draft, farCourse.Status);
    }

    private static SklepDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(warnings => warnings.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

        return new SklepDbContext(options);
    }

    private static Subject SeedSubject(SklepDbContext context)
    {
        var category = new Category { Name = "IT", IsVisibleOnPortal = true };
        var subject = new Subject
        {
            Code = "CSHARP",
            Title = "C#",
            Description = "Opis",
            Category = category
        };
        context.Subjects.Add(subject);
        return subject;
    }

    private static Semester SeedSemester(
        SklepDbContext context,
        string name,
        DateTime startDate,
        DateTime endDate)
    {
        var semester = new Semester
        {
            Name = name,
            StartDate = startDate,
            EndDate = endDate
        };
        context.Semesters.Add(semester);
        return semester;
    }

    private static Course SeedCourse(
        SklepDbContext context,
        Subject subject,
        Semester semester,
        string code,
        CourseStatus status)
    {
        var course = new Course
        {
            Subject = subject,
            Semester = semester,
            Code = code,
            IsActive = true,
            Status = status,
            Price = 1000m,
            StartDate = semester.StartDate,
            EndDate = semester.EndDate
        };
        context.Courses.Add(course);
        return course;
    }
}
