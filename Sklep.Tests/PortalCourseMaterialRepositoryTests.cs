using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Repositories;
using Sklep.Infrastructure.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Options;
using Sklep.Models.Requests.LecturerCourses;
using Xunit;

namespace Sklep.Tests;

public class PortalCourseMaterialRepositoryTests
{
    [Fact]
    public async Task LecturerCanCreateFolder_AndStudentSeesOnlyOwnDelivery()
    {
        await using var context = CreateContext();
        var seeded = SeedCourse(context);
        var repository = CreateRepository(context);

        var folder = await repository.CreateFolderAsync(
            "lecturer-1",
            seeded.CourseId,
            new CreateCourseMaterialFolderRequest
            {
                CourseDeliveryId = seeded.LectureDeliveryId,
                Name = "Wykłady"
            });

        Assert.NotNull(folder);

        var material = await repository.CreateMaterialAsync(
            "lecturer-1",
            seeded.CourseId,
            seeded.LectureDeliveryId,
            folder!.Id,
            "Slajdy");
        await repository.UpdateMaterialAsync(
            "lecturer-1",
            seeded.CourseId,
            material!.Id,
            new UpdateCourseMaterialRequest { IsPublished = true });

        var lectureLibrary = await repository.GetLibraryForStudentAsync(
            "student-1",
            seeded.CourseId,
            seeded.LectureDeliveryId);
        var labLibrary = await repository.GetLibraryForStudentAsync(
            "student-1",
            seeded.CourseId,
            seeded.LabDeliveryId);

        Assert.NotNull(lectureLibrary);
        Assert.Single(lectureLibrary!.Folders);
        Assert.Equal("Wykłady", lectureLibrary.Folders[0].Name);
        Assert.NotNull(labLibrary);
        Assert.Empty(labLibrary!.Folders);
    }

    [Fact]
    public async Task StrangerCannotReadOrManageMaterials()
    {
        await using var context = CreateContext();
        var seeded = SeedCourse(context);
        var repository = CreateRepository(context);

        await repository.CreateFolderAsync(
            "lecturer-1",
            seeded.CourseId,
            new CreateCourseMaterialFolderRequest
            {
                CourseDeliveryId = seeded.LectureDeliveryId,
                Name = "Slajdy"
            });

        Assert.Null(await repository.GetLibraryForStudentAsync("stranger", seeded.CourseId, seeded.LectureDeliveryId));
        Assert.Null(await repository.GetLibraryForLecturerAsync("stranger", seeded.CourseId, seeded.LectureDeliveryId));
        Assert.Null(await repository.CreateFolderAsync(
            "stranger",
            seeded.CourseId,
            new CreateCourseMaterialFolderRequest
            {
                CourseDeliveryId = seeded.LectureDeliveryId,
                Name = "Obcy"
            }));
    }

    [Fact]
    public async Task DeleteFolder_RemovesNestedMaterials()
    {
        await using var context = CreateContext();
        var seeded = SeedCourse(context);
        var repository = CreateRepository(context);

        var folder = await repository.CreateFolderAsync(
            "lecturer-1",
            seeded.CourseId,
            new CreateCourseMaterialFolderRequest
            {
                CourseDeliveryId = seeded.LectureDeliveryId,
                Name = "PDF"
            });

        var material = await repository.CreateMaterialAsync(
            "lecturer-1",
            seeded.CourseId,
            seeded.LectureDeliveryId,
            folder!.Id,
            "Notatki");

        var urls = await repository.DeleteFolderAsync("lecturer-1", seeded.CourseId, folder.Id);

        Assert.NotNull(urls);
        Assert.Null(await context.CourseDeliveryMaterialFolders.AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == folder.Id && !item.IsDeleted));
        Assert.Null(await context.CourseDeliveryMaterials.AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == material!.Id && !item.IsDeleted));
    }

    [Fact]
    public async Task DownloadAccess_RequiresExistingMaterialRecord()
    {
        await using var context = CreateContext();
        var seeded = SeedCourse(context);
        var repository = CreateRepository(context);
        var material = await repository.CreateMaterialAsync(
            "lecturer-1",
            seeded.CourseId,
            seeded.LectureDeliveryId,
            null,
            "Slajd");
        Assert.NotNull(material);

        var url = $"/uploads/course-attachments/{seeded.CourseId}/materials/{material!.Id}/file.pdf";
        await repository.UpdateMaterialAttachmentAsync("lecturer-1", seeded.CourseId, material.Id, url, "file.pdf");

        var access = CreateAccessService(context);
        Assert.True(await access.CanAccessAttachmentAsync("student-1", PortalZoneNames.Student, url));
        Assert.True(await access.CanAccessAttachmentAsync("lecturer-1", PortalZoneNames.Employee, url));
        Assert.False(await access.CanAccessAttachmentAsync(
            "student-1",
            PortalZoneNames.Student,
            $"/uploads/course-attachments/{seeded.CourseId}/materials/{material.Id + 99}/file.pdf"));
        Assert.False(await access.CanAccessAttachmentAsync("stranger", PortalZoneNames.Student, url));
    }

    [Fact]
    public async Task StudentSeesOnlyPublishedMaterials()
    {
        await using var context = CreateContext();
        var seeded = SeedCourse(context);
        var repository = CreateRepository(context);

        var draft = await repository.CreateMaterialAsync(
            "lecturer-1",
            seeded.CourseId,
            seeded.LectureDeliveryId,
            null,
            "Szkic");
        var published = await repository.CreateMaterialAsync(
            "lecturer-1",
            seeded.CourseId,
            seeded.LectureDeliveryId,
            null,
            "Aktywny");

        await repository.UpdateMaterialAsync(
            "lecturer-1",
            seeded.CourseId,
            draft!.Id,
            new UpdateCourseMaterialRequest { IsPublished = false });

        var studentLibrary = await repository.GetLibraryForStudentAsync(
            "student-1",
            seeded.CourseId,
            seeded.LectureDeliveryId);
        var lecturerLibrary = await repository.GetLibraryForLecturerAsync(
            "lecturer-1",
            seeded.CourseId,
            seeded.LectureDeliveryId);

        Assert.NotNull(studentLibrary);
        Assert.Single(studentLibrary!.Materials);
        Assert.Equal("Aktywny", studentLibrary.Materials[0].Title);
        Assert.Equal(1, studentLibrary.MaterialsCount);
        Assert.NotNull(lecturerLibrary);
        Assert.Equal(2, lecturerLibrary!.Materials.Count);
        Assert.Contains(lecturerLibrary.Materials, item => item.Id == draft!.Id && !item.IsPublished);
    }

    private static PortalCourseMaterialRepository CreateRepository(SklepDbContext context) =>
        new(
            context,
            new PortalStudentGradeRepository(context),
            new PortalLecturerGradeRepository(context));

    private static CourseAttachmentAccessService CreateAccessService(SklepDbContext context)
    {
        var storage = new CourseAttachmentStorageService(
            Options.Create(new CourseAttachmentOptions
            {
                StoragePath = Path.Combine(Path.GetTempPath(), "sklep-materials-tests"),
                PublicPath = "/uploads/course-attachments"
            }),
            new TestHostEnvironment());

        return new CourseAttachmentAccessService(
            context,
            storage,
            new PortalStudentGradeRepository(context),
            new PortalLecturerGradeRepository(context));
    }

    private static SklepDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(warnings => warnings.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

        return new SklepDbContext(options);
    }

    private static SeededCourse SeedCourse(SklepDbContext context)
    {
        var category = new Category { Name = "IT", IsVisibleOnPortal = true };
        var subject = new Subject { Code = "INF", Title = "Informatyka", Category = category };
        var semester = new Semester
        {
            Name = "2025/2026 letni",
            StartDate = new DateTime(2026, 2, 16),
            EndDate = new DateTime(2026, 6, 30)
        };
        var formLecture = new CourseDeliveryForm { Name = "Wykład" };
        var formLab = new CourseDeliveryForm { Name = "Laboratorium" };
        var department = new Department { Name = "Wydział", Code = "W" };
        var job = new JobPosition { Name = "Wykładowca", Code = "LEC" };
        var lecturer = new Lecturer { FirstName = "Anna", LastName = "Nowak", Email = "anna@uczelnia.edu.pl" };
        var worker = new Worker
        {
            UserId = "lecturer-1",
            FirstName = "Anna",
            LastName = "Nowak",
            ContactEmail = "anna@uczelnia.edu.pl",
            Department = department,
            JobPosition = job,
            LecturerProfile = lecturer
        };
        var course = new Course
        {
            Subject = subject,
            Semester = semester,
            Code = "INF-101",
            IsActive = true,
            Status = CourseStatus.InProgress,
            MainLecturer = lecturer
        };
        var lecture = new CourseDelivery
        {
            Course = course,
            CourseDeliveryForm = formLecture,
            SubjectDeliveryId = 1,
            DurationMinutes = 90
        };
        var lab = new CourseDelivery
        {
            Course = course,
            CourseDeliveryForm = formLab,
            SubjectDeliveryId = 2,
            DurationMinutes = 90
        };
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
        context.CourseDeliveryForms.AddRange(formLecture, formLab);
        context.Departments.Add(department);
        context.JobPositions.Add(job);
        context.Lecturers.Add(lecturer);
        context.Workers.Add(worker);
        context.Courses.Add(course);
        context.CourseDeliveries.AddRange(lecture, lab);
        context.StudentProfiles.Add(student);
        context.Enrollments.Add(enrollment);
        context.SaveChanges();

        return new SeededCourse(course.Id, lecture.Id, lab.Id);
    }

    private sealed record SeededCourse(int CourseId, int LectureDeliveryId, int LabDeliveryId);

    private sealed class TestHostEnvironment : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = "Tests";
        public string ApplicationName { get; set; } = "Sklep.Tests";
        public string ContentRootPath { get; set; } = Path.GetTempPath();
        public Microsoft.Extensions.FileProviders.IFileProvider ContentRootFileProvider { get; set; } =
            new Microsoft.Extensions.FileProviders.NullFileProvider();
    }
}
