using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Repositories;
using Xunit;

namespace Sklep.Tests;

public class PublicCourseScheduleRepositoryTests
{
    private static DbContextOptions<SklepDbContext> CreateOptions() =>
        new DbContextOptionsBuilder<SklepDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .ConfigureWarnings(w => w.Ignore(InMemoryEventId.TransactionIgnoredWarning))
            .Options;

    [Fact]
    public async Task GetPublicCourseScheduleByIdAsync_ReturnsOrderedMeetingsForPublicCourse()
    {
        var options = CreateOptions();

        await using var context = new SklepDbContext(options);

        var category = new Category { Name = "IT", IsVisibleOnPortal = true };
        var subject = new Subject
        {
            Code = "CSHARP",
            Title = "Programowanie C#",
            Description = "Opis",
            Category = category
        };
        var semester = new Semester
        {
            Name = "Semestr letni 2026",
            StartDate = new DateTime(2026, 10, 1),
            EndDate = new DateTime(2027, 2, 15)
        };
        var course = new Course
        {
            Subject = subject,
            Semester = semester,
            Code = "K-001",
            IsActive = true,
            Status = CourseStatus.Published,
            Price = 1200m,
            StartDate = new DateTime(2026, 10, 1),
            EndDate = new DateTime(2027, 2, 15)
        };
        var deliveryForm = new CourseDeliveryForm { Name = "Wykład", HourlyRate = 100m };
        var subjectDelivery = new SubjectDelivery
        {
            Subject = subject,
            CourseDeliveryForm = deliveryForm,
            DurationMinutes = 135,
            RequiresComputerRoom = false,
            SortOrder = 1
        };
        var lecturer = new Lecturer
        {
            FirstName = "Jan",
            LastName = "Kowalski",
            Email = "jan@example.com",
            PhoneNumber = "123",
            Biography = ""
        };
        var room = new Room
        {
            Name = "C005",
            Capacity = 20,
            IsOnline = false,
            IsComputerRoom = true,
            AllowsConcurrentMeetings = false,
            IsActive = true,
            SortOrder = 1
        };
        var delivery = new CourseDelivery
        {
            Course = course,
            SubjectDelivery = subjectDelivery,
            CourseDeliveryForm = deliveryForm,
            DurationMinutes = 135,
            SortOrder = 1
        };
        var firstMeeting = new CourseMeeting
        {
            Course = course,
            CourseDelivery = delivery,
            Room = room,
            Lecturer = lecturer,
            StartAt = new DateTime(2026, 10, 5, 8, 0, 0),
            EndAt = new DateTime(2026, 10, 5, 10, 15, 0),
            Status = CourseMeetingStatus.Scheduled,
            Topic = "Wprowadzenie"
        };
        var secondMeeting = new CourseMeeting
        {
            Course = course,
            CourseDelivery = delivery,
            Room = room,
            Lecturer = lecturer,
            StartAt = new DateTime(2026, 10, 12, 8, 0, 0),
            EndAt = new DateTime(2026, 10, 12, 10, 15, 0),
            Status = CourseMeetingStatus.Rescheduled,
            Topic = "Lista zmian"
        };

        context.Categories.Add(category);
        context.Subjects.Add(subject);
        context.Semesters.Add(semester);
        context.CourseDeliveryForms.Add(deliveryForm);
        context.SubjectDeliveries.Add(subjectDelivery);
        context.Courses.Add(course);
        context.Lecturers.Add(lecturer);
        context.Rooms.Add(room);
        context.CourseDeliveries.Add(delivery);
        context.CourseMeetings.AddRange(firstMeeting, secondMeeting);
        await context.SaveChangesAsync();

        var repository = new CourseRepository(context);

        var schedule = await repository.GetPublicCourseScheduleByIdAsync(course.Id);

        Assert.Equal(2, schedule.Count);
        Assert.Equal(firstMeeting.StartAt, schedule[0].StartAt);
        Assert.Equal(secondMeeting.StartAt, schedule[1].StartAt);
        Assert.Equal("Wykład", schedule[0].FormName);
        Assert.Equal("Jan Kowalski", schedule[0].LecturerFullName);
        Assert.Equal("Zaplanowane", schedule[0].StatusLabel);
        Assert.Equal("Przełożone", schedule[1].StatusLabel);
    }

    [Fact]
    public async Task GetPublicCourseScheduleByIdAsync_ReturnsEmptyForHiddenCourse()
    {
        var options = CreateOptions();

        await using var context = new SklepDbContext(options);

        var category = new Category { Name = "IT", IsVisibleOnPortal = false };
        var subject = new Subject
        {
            Code = "JS",
            Title = "JavaScript",
            Description = "Opis",
            Category = category
        };
        var semester = new Semester
        {
            Name = "Semestr zimowy 2026",
            StartDate = new DateTime(2026, 10, 1),
            EndDate = new DateTime(2027, 2, 15)
        };
        var course = new Course
        {
            Subject = subject,
            Semester = semester,
            Code = "K-002",
            IsActive = true,
            Status = CourseStatus.Published,
            StartDate = new DateTime(2026, 10, 1),
            EndDate = new DateTime(2027, 2, 15)
        };

        context.Categories.Add(category);
        context.Subjects.Add(subject);
        context.Semesters.Add(semester);
        context.Courses.Add(course);
        await context.SaveChangesAsync();

        var repository = new CourseRepository(context);

        var schedule = await repository.GetPublicCourseScheduleByIdAsync(course.Id);

        Assert.Empty(schedule);
    }
}
