using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Repositories;
using Sklep.Models.Helpers;
using Sklep.Models.Requests.Syllabus;
using Sklep.Models.Syllabus;
using Xunit;

namespace Sklep.Tests;

public class PortalCourseSyllabusRepositoryTests
{
    [Fact]
    public async Task StudentWithoutAccess_GetsNull()
    {
        await using var context = CreateContext();
        var seeded = SeedCourse(context);
        var repository = CreateRepository(context);

        Assert.Null(await repository.GetForStudentAsync("stranger", seeded.CourseId));
    }

    [Fact]
    public async Task StudentSeesOnlyFilledSections()
    {
        await using var context = CreateContext();
        var seeded = SeedCourse(context);
        var repository = CreateRepository(context);

        await repository.SaveForLecturerAsync(
            "lecturer-1",
            seeded.CourseId,
            new SaveCourseSyllabusRequest
            {
                CreditForm = "Z/E",
                Sections =
                [
                    new SaveCourseSyllabusSectionRequest
                    {
                        DefinitionId = seeded.DescriptionSectionId,
                        Content = new SyllabusRichTextContent { Html = "<p>Opis kursu</p>" }
                    }
                ]
            });

        var studentSyllabus = await repository.GetForStudentAsync("student-1", seeded.CourseId);
        var lecturerSyllabus = await repository.GetForLecturerAsync("lecturer-1", seeded.CourseId);

        Assert.NotNull(studentSyllabus);
        Assert.True(studentSyllabus!.HasContent);
        Assert.Single(studentSyllabus.Sections);
        Assert.Equal(SyllabusSectionKeys.Description, studentSyllabus.Sections[0].Key);

        Assert.NotNull(lecturerSyllabus);
        Assert.True(lecturerSyllabus!.CanEdit);
        Assert.True(lecturerSyllabus.Sections.Count > 1);

        var secondaryLecturerSyllabus = await repository.GetForLecturerAsync("lecturer-2", seeded.CourseId);
        Assert.NotNull(secondaryLecturerSyllabus);
        Assert.False(secondaryLecturerSyllabus!.CanEdit);
        Assert.True(secondaryLecturerSyllabus.HasContent);
        Assert.Single(secondaryLecturerSyllabus.Sections);
        Assert.Equal(SyllabusSectionKeys.Description, secondaryLecturerSyllabus.Sections[0].Key);
    }

    [Fact]
    public async Task SecondaryLecturerCannotSaveSyllabus()
    {
        await using var context = CreateContext();
        var seeded = SeedCourse(context);
        var repository = CreateRepository(context);

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() =>
            repository.SaveForLecturerAsync(
                "lecturer-2",
                seeded.CourseId,
                new SaveCourseSyllabusRequest { CreditForm = "E" }));

        var dto = await repository.GetForLecturerAsync("lecturer-2", seeded.CourseId);
        Assert.NotNull(dto);
        Assert.False(dto!.CanEdit);
        Assert.False(dto.HasContent);
        Assert.Empty(dto.Sections);
    }

    [Fact]
    public void SeededGradingScale_MatchesFinalGradeCalculator()
    {
        using var context = CreateContext();
        SyllabusTemplateSeedData.Initialize(context);

        var bands = context.GradingScaleBands.OrderBy(item => item.PointsFrom).ToList();
        Assert.Equal(7, bands.Count);

        Assert.Equal(2.0m, FinalGradeCalculator.MapPercentageToFinalGrade(50));
        Assert.Equal(3.0m, FinalGradeCalculator.MapPercentageToFinalGrade(51));
        Assert.Equal(5.5m, FinalGradeCalculator.MapPercentageToFinalGrade(95));

        Assert.Equal(2.0m, bands[0].GradeValue);
        Assert.Equal(50m, bands[0].PointsTo);
        Assert.Equal(5.5m, bands[^1].GradeValue);
        Assert.Equal(95m, bands[^1].PointsFrom);
    }

    private static PortalCourseSyllabusRepository CreateRepository(SklepDbContext context) =>
        new(
            context,
            new PortalStudentGradeRepository(context),
            new PortalLecturerGradeRepository(context));

    private static SklepDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(warnings => warnings.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

        var context = new SklepDbContext(options);
        SyllabusTemplateSeedData.Initialize(context);
        return context;
    }

    private static SeededCourse SeedCourse(SklepDbContext context)
    {
        var category = new Category { Name = "IT", IsVisibleOnPortal = true };
        var subject = new Subject { Code = "INF", Title = "Informatyka", Category = category, Ects = 6 };
        var semester = new Semester
        {
            Name = "2025/2026 letni",
            StartDate = new DateTime(2026, 2, 16),
            EndDate = new DateTime(2026, 6, 30)
        };
        var formLecture = new CourseDeliveryForm { Name = "Wykład" };
        var department = new Department { Name = "Wydział", Code = "W" };
        var job = new JobPosition { Name = "Wykładowca", Code = "LEC" };
        var mainLecturer = new Lecturer { FirstName = "Anna", LastName = "Nowak", Email = "anna@uczelnia.edu.pl" };
        var secondLecturer = new Lecturer { FirstName = "Piotr", LastName = "Lis", Email = "piotr@uczelnia.edu.pl" };
        var mainWorker = new Worker
        {
            UserId = "lecturer-1",
            FirstName = "Anna",
            LastName = "Nowak",
            ContactEmail = "anna@uczelnia.edu.pl",
            Department = department,
            JobPosition = job,
            LecturerProfile = mainLecturer
        };
        var secondWorker = new Worker
        {
            UserId = "lecturer-2",
            FirstName = "Piotr",
            LastName = "Lis",
            ContactEmail = "piotr@uczelnia.edu.pl",
            Department = department,
            JobPosition = job,
            LecturerProfile = secondLecturer
        };
        var course = new Course
        {
            Subject = subject,
            Semester = semester,
            Code = "INF-101",
            IsActive = true,
            Status = CourseStatus.InProgress,
            MainLecturer = mainLecturer,
            TotalDurationMinutes = 2025
        };
        var lecture = new CourseDelivery
        {
            Course = course,
            CourseDeliveryForm = formLecture,
            DurationMinutes = 2025
        };
        lecture.Lecturers.Add(new CourseDeliveryLecturer
        {
            Lecturer = secondLecturer,
            SortOrder = 1
        });
        var student = new StudentProfile
        {
            UserId = "student-1",
            FirstName = "Jan",
            LastName = "Kowalski",
            StudentNumber = "S-1"
        };
        var enrollment = new Enrollment
        {
            UserId = "student-1",
            Course = course,
            Status = EnrollmentStatus.Active
        };

        context.Categories.Add(category);
        context.Subjects.Add(subject);
        context.Semesters.Add(semester);
        context.CourseDeliveryForms.Add(formLecture);
        context.Departments.Add(department);
        context.JobPositions.Add(job);
        context.Lecturers.AddRange(mainLecturer, secondLecturer);
        context.Workers.AddRange(mainWorker, secondWorker);
        context.Courses.Add(course);
        context.CourseDeliveries.Add(lecture);
        context.StudentProfiles.Add(student);
        context.Enrollments.Add(enrollment);
        context.SaveChanges();

        var descriptionSectionId = context.SyllabusSectionDefinitions
            .Single(item => item.Key == SyllabusSectionKeys.Description)
            .Id;

        return new SeededCourse(course.Id, descriptionSectionId);
    }

    private sealed record SeededCourse(int CourseId, int DescriptionSectionId);
}

public class SyllabusContentRulesTests
{
    [Fact]
    public void EmptyJson_IsNotMeaningful()
    {
        Assert.False(SyllabusContentRules.HasMeaningfulContent(SyllabusSectionKind.RichText, "{}"));
        Assert.False(SyllabusContentRules.HasMeaningfulContent(SyllabusSectionKind.LiteratureList, "{\"items\":[]}"));
        Assert.False(SyllabusContentRules.HasMeaningfulContent(
            SyllabusSectionKind.Assessment,
            "{\"creditForm\":\"\",\"outcomeAssessments\":[],\"pointRows\":[],\"rules\":[]}"));
    }

    [Fact]
    public void FilledAssessment_IsMeaningful()
    {
        Assert.True(SyllabusContentRules.HasMeaningfulContent(
            SyllabusSectionKind.Assessment,
            SyllabusJson.Serialize(new SyllabusAssessmentContent
            {
                CreditForm = "Z/E",
                PointRows = [new SyllabusPointRow { Description = "Ćwiczenia", Points = 50 }]
            })));
    }
}
