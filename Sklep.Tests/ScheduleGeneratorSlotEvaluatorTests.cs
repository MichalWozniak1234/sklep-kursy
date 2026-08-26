using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;
using Sklep.Services.Schedule;
using Xunit;

namespace Sklep.Tests;

public class ScheduleGeneratorSlotEvaluatorTests
{
    [Fact]
    public void EvaluateCandidate_does_not_emit_UnknownMeeting_for_draft_ids_missing_from_snapshot()
    {
        var course = CreateCourse();
        var roomMeta = CreateRoomMeta();
        var defaultModes = new Dictionary<int, string> { [course.CourseId] = "Stacjonarny" };
        var snapshot = new List<ScheduleOverlapMeetingDto>
        {
            CreateSnapshotMeeting(50, courseId: 99, roomId: 20, lecturerId: 8, hour: 8)
        };
        var draft = CreateSaveItem(id: 101, course.CourseId, deliveryId: 11, roomId: 10, lecturerId: 7, hour: 8);

        var existing = ScheduleGeneratorSlotEvaluator.BuildExistingRows(
            snapshot,
            [draft],
            course,
            roomMeta,
            defaultModes);
        var proposed = ScheduleGeneratorSlotEvaluator.CreateProposedMeeting(
            course,
            course.Deliveries[1],
            new DateTime(2026, 3, 17, 8, 0, 0, DateTimeKind.Unspecified),
            new DateTime(2026, 3, 17, 10, 15, 0, DateTimeKind.Unspecified),
            roomId: 10,
            lecturerId: 7,
            roomMeta);

        var conflicts = ScheduleGeneratorSlotEvaluator.EvaluateCandidate(
            proposed,
            existing,
            new Dictionary<int, HashSet<string>>(),
            new Dictionary<int, int>(),
            new HashSet<DateOnly>(),
            treatRoomCapacityAsBlocking: true);

        Assert.DoesNotContain(conflicts, conflict => conflict.Kind == "UnknownMeeting");
        Assert.Empty(conflicts);
        Assert.Equal("CRS-0581", proposed.CourseCode);
        Assert.Equal("Ćwiczenia", proposed.CourseDeliveryFormName);
    }

    [Fact]
    public void EvaluateCandidate_detects_room_conflict_with_other_course_in_snapshot()
    {
        var course = CreateCourse();
        var roomMeta = CreateRoomMeta();
        var defaultModes = new Dictionary<int, string> { [course.CourseId] = "Stacjonarny" };
        var start = new DateTime(2026, 3, 16, 8, 0, 0, DateTimeKind.Unspecified);
        var snapshot = new List<ScheduleOverlapMeetingDto>
        {
            CreateSnapshotMeeting(50, courseId: 99, roomId: 10, lecturerId: 8, hour: 8)
        };
        snapshot[0].CourseCode = "CRS-0665";
        snapshot[0].CourseTitle = "Modelowanie DevOps";
        snapshot[0].CourseDeliveryFormName = "Laboratorium";

        var existing = ScheduleGeneratorSlotEvaluator.BuildExistingRows(
            snapshot,
            [],
            course,
            roomMeta,
            defaultModes);
        var proposed = ScheduleGeneratorSlotEvaluator.CreateProposedMeeting(
            course,
            course.Deliveries[1],
            start,
            start.AddMinutes(135),
            roomId: 10,
            lecturerId: 7,
            roomMeta);

        var conflicts = ScheduleGeneratorSlotEvaluator.EvaluateCandidate(
            proposed,
            existing,
            new Dictionary<int, HashSet<string>>(),
            new Dictionary<int, int>(),
            new HashSet<DateOnly>(),
            treatRoomCapacityAsBlocking: true);

        Assert.Contains(conflicts, conflict => conflict.Kind == "Room");
        Assert.DoesNotContain(conflicts, conflict => conflict.Kind == "UnknownMeeting");
        Assert.Contains("CRS-0581", conflicts.First(conflict => conflict.Kind == "Room").Message);
        Assert.DoesNotContain("bez nazwy", conflicts.First(conflict => conflict.Kind == "Room").Message);
    }

    [Fact]
    public void EvaluateCandidate_detects_room_conflict_with_draft_meeting_not_in_snapshot()
    {
        var course = CreateCourse();
        var roomMeta = CreateRoomMeta();
        var defaultModes = new Dictionary<int, string> { [course.CourseId] = "Stacjonarny" };
        var start = new DateTime(2026, 3, 16, 8, 0, 0, DateTimeKind.Unspecified);
        var draft = CreateSaveItem(id: 101, course.CourseId, deliveryId: 10, roomId: 10, lecturerId: 7, hour: 8);

        var existing = ScheduleGeneratorSlotEvaluator.BuildExistingRows(
            [],
            [draft],
            course,
            roomMeta,
            defaultModes);
        var proposed = ScheduleGeneratorSlotEvaluator.CreateProposedMeeting(
            course,
            course.Deliveries[1],
            start,
            start.AddMinutes(135),
            roomId: 10,
            lecturerId: 9,
            roomMeta);

        var conflicts = ScheduleGeneratorSlotEvaluator.EvaluateCandidate(
            proposed,
            existing,
            new Dictionary<int, HashSet<string>>(),
            new Dictionary<int, int>(),
            new HashSet<DateOnly>(),
            treatRoomCapacityAsBlocking: true);

        Assert.Contains(conflicts, conflict => conflict.Kind == "Room");
        Assert.DoesNotContain(conflicts, conflict => conflict.Kind == "UnknownMeeting");
    }

    [Fact]
    public void Validate_does_not_emit_UnknownMeeting_when_draft_ids_are_injected_into_snapshot()
    {
        var course = CreateCourse();
        var roomMeta = CreateRoomMeta();
        var defaultModes = new Dictionary<int, string> { [course.CourseId] = "Stacjonarny" };
        var draft = CreateSaveItem(id: 101, course.CourseId, deliveryId: 10, roomId: 10, lecturerId: 7, hour: 8);
        var generated = CreateSaveItem(id: 0, course.CourseId, deliveryId: 11, roomId: 20, lecturerId: 9, hour: 8);
        generated.Id = null;
        generated.StartAt = new DateTime(2026, 3, 17, 8, 0, 0, DateTimeKind.Unspecified);
        generated.EndAt = generated.StartAt.AddMinutes(135);

        var snapshot = ScheduleGeneratorSlotEvaluator.BuildExistingRows(
            [],
            [draft],
            course,
            roomMeta,
            defaultModes);

        var result = ScheduleOverlapValidator.Validate(
            new ScheduleSaveRequest
            {
                SemesterId = 1,
                Meetings = [draft, generated]
            },
            snapshot,
            new Dictionary<int, HashSet<string>>(),
            new Dictionary<int, int>(),
            new HashSet<DateOnly>(),
            defaultModes,
            roomMeta);

        Assert.DoesNotContain(result.BlockingConflicts, conflict => conflict.Kind == "UnknownMeeting");
        Assert.True(result.CanSave);
    }

    private static ScheduleCourseGenerationContextDto CreateCourse() =>
        new()
        {
            CourseId = 581,
            CourseCode = "CRS-0581",
            CourseTitle = "Programowanie C++",
            DefaultDeliveryModeId = 1,
            DefaultDeliveryModeName = "Stacjonarny",
            Deliveries =
            [
                new ScheduleCourseDeliveryGenerationDto { CourseDeliveryId = 10, FormName = "Wykład" },
                new ScheduleCourseDeliveryGenerationDto { CourseDeliveryId = 11, FormName = "Ćwiczenia" }
            ]
        };

    private static Dictionary<int, ScheduleRoomMetaDto> CreateRoomMeta() =>
        new()
        {
            [10] = new ScheduleRoomMetaDto { AllowsConcurrentMeetings = false, Capacity = 30 },
            [20] = new ScheduleRoomMetaDto { AllowsConcurrentMeetings = false, Capacity = 30 }
        };

    private static ScheduleMeetingSaveItemDto CreateSaveItem(
        int id,
        int courseId,
        int deliveryId,
        int roomId,
        int lecturerId,
        int hour)
    {
        var start = new DateTime(2026, 3, 16, hour, 0, 0, DateTimeKind.Unspecified);
        return new ScheduleMeetingSaveItemDto
        {
            Id = id,
            CourseId = courseId,
            CourseDeliveryId = deliveryId,
            RoomId = roomId,
            LecturerId = lecturerId,
            DeliveryModeId = 1,
            StartAt = start,
            EndAt = start.AddMinutes(135),
            Status = 0
        };
    }

    private static ScheduleOverlapMeetingDto CreateSnapshotMeeting(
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
            CourseDeliveryFormName = "Laboratorium",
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
