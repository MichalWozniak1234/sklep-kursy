using Sklep.Models.DTO.Schedule;
using Sklep.Services.Schedule;
using Xunit;

namespace Sklep.Tests;

public class ScheduleOverlapValidatorTests
{
    [Fact]
    public void EvaluateProposedMeeting_skips_room_conflict_when_room_not_selected()
    {
        var existing = CreateMeeting(1, courseId: 2, roomId: 10, lecturerId: 20, hour: 8);
        var proposed = CreateMeeting(-1, courseId: 1, roomId: 0, lecturerId: 30, hour: 8);

        var conflicts = ScheduleOverlapValidator.EvaluateProposedMeeting(
            proposed,
            [existing],
            new Dictionary<int, HashSet<string>>(),
            new Dictionary<int, int>(),
            new HashSet<DateOnly>(),
            treatHolidayAsBlocking: true,
            treatRoomCapacityAsBlocking: true);

        Assert.DoesNotContain(conflicts, conflict => conflict.Kind == "Room");
    }

    [Fact]
    public void EvaluateProposedMeeting_detects_room_conflict()
    {
        var existing = CreateMeeting(1, courseId: 2, roomId: 10, lecturerId: 20, hour: 8);
        var proposed = CreateMeeting(-1, courseId: 1, roomId: 10, lecturerId: 30, hour: 8);

        var conflicts = ScheduleOverlapValidator.EvaluateProposedMeeting(
            proposed,
            [existing],
            new Dictionary<int, HashSet<string>>(),
            new Dictionary<int, int>(),
            new HashSet<DateOnly>(),
            treatHolidayAsBlocking: true,
            treatRoomCapacityAsBlocking: true);

        Assert.Contains(conflicts, conflict => conflict.Kind == "Room");
    }

    [Fact]
    public void EvaluateProposedMeeting_allows_concurrent_room()
    {
        var existing = CreateMeeting(1, courseId: 2, roomId: 10, lecturerId: 20, hour: 8);
        existing.RoomAllowsConcurrentMeetings = true;

        var proposed = CreateMeeting(-1, courseId: 1, roomId: 10, lecturerId: 30, hour: 8);
        proposed.RoomAllowsConcurrentMeetings = true;

        var conflicts = ScheduleOverlapValidator.EvaluateProposedMeeting(
            proposed,
            [existing],
            new Dictionary<int, HashSet<string>>(),
            new Dictionary<int, int>(),
            new HashSet<DateOnly>(),
            treatHolidayAsBlocking: true,
            treatRoomCapacityAsBlocking: true);

        Assert.DoesNotContain(conflicts, conflict => conflict.Kind == "Room");
    }

    [Fact]
    public void EvaluateProposedMeeting_detects_student_conflict()
    {
        var existing = CreateMeeting(1, courseId: 2, roomId: 11, lecturerId: 21, hour: 8);
        var proposed = CreateMeeting(-1, courseId: 1, roomId: 12, lecturerId: 31, hour: 8);

        var activeUsers = new Dictionary<int, HashSet<string>>
        {
            [1] = new HashSet<string>(StringComparer.Ordinal) { "student-1" },
            [2] = new HashSet<string>(StringComparer.Ordinal) { "student-1" }
        };

        var conflicts = ScheduleOverlapValidator.EvaluateProposedMeeting(
            proposed,
            [existing],
            activeUsers,
            new Dictionary<int, int>(),
            new HashSet<DateOnly>(),
            treatHolidayAsBlocking: true,
            treatRoomCapacityAsBlocking: true);

        Assert.Contains(conflicts, conflict => conflict.Kind == "Student");
    }

    [Fact]
    public void EvaluateProposedMeeting_blocks_holiday_in_wizard_mode()
    {
        var proposed = CreateMeeting(-1, courseId: 1, roomId: 10, lecturerId: 20, hour: 8);
        var holidays = new HashSet<DateOnly> { DateOnly.FromDateTime(proposed.StartAt) };

        var conflicts = ScheduleOverlapValidator.EvaluateProposedMeeting(
            proposed,
            Array.Empty<ScheduleOverlapMeetingDto>(),
            new Dictionary<int, HashSet<string>>(),
            new Dictionary<int, int>(),
            holidays,
            treatHolidayAsBlocking: true,
            treatRoomCapacityAsBlocking: true);

        Assert.Contains(conflicts, conflict => conflict.Kind == "Holiday");
    }

    private static ScheduleOverlapMeetingDto CreateMeeting(
        int id,
        int courseId,
        int roomId,
        int lecturerId,
        int hour)
    {
        var start = new DateTime(2026, 3, 16, hour, 0, 0, DateTimeKind.Unspecified);
        return new ScheduleOverlapMeetingDto
        {
            Id = id,
            CourseId = courseId,
            CourseCode = $"C{courseId}",
            CourseTitle = $"Course {courseId}",
            CourseDeliveryFormName = "Wyklad",
            CourseDeliveryId = courseId * 10,
            RoomId = roomId,
            RoomAllowsConcurrentMeetings = false,
            RoomCapacity = 30,
            LecturerId = lecturerId,
            StartAt = start,
            EndAt = start.AddMinutes(135),
            Status = 0,
            CourseDefaultDeliveryModeName = "Stacjonarny"
        };
    }
}
