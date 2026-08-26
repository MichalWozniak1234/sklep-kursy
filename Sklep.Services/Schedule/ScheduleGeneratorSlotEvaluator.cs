using Sklep.Models.DTO.Schedule;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Services.Schedule;

public static class ScheduleGeneratorSlotEvaluator
{
    private const int StatusScheduled = 0;
    private const int FirstSyntheticAcceptedId = -10_000;
    private const int ProposedMeetingId = -1;

    public static List<ScheduleOverlapMeetingDto> BuildExistingRows(
        IEnumerable<ScheduleOverlapMeetingDto> snapshot,
        IEnumerable<ScheduleMeetingSaveItemDto> acceptedItems,
        ScheduleCourseGenerationContextDto course,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMeta,
        IReadOnlyDictionary<int, string> defaultModes)
    {
        var formNames = course.Deliveries.ToDictionary(d => d.CourseDeliveryId, d => d.FormName);
        var rows = snapshot.ToList();
        var syntheticId = FirstSyntheticAcceptedId;

        foreach (var item in acceptedItems)
        {
            var id = item.Id is > 0 ? item.Id.Value : syntheticId--;
            rows.Add(ToOverlapRow(item, course, formNames, roomMeta, defaultModes, id));
        }

        return rows;
    }

    public static ScheduleOverlapMeetingDto CreateProposedMeeting(
        ScheduleCourseGenerationContextDto course,
        ScheduleCourseDeliveryGenerationDto delivery,
        DateTime startAt,
        DateTime endAt,
        int roomId,
        int lecturerId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMeta)
    {
        var proposed = new ScheduleOverlapMeetingDto
        {
            Id = ProposedMeetingId,
            CourseId = course.CourseId,
            CourseCode = course.CourseCode,
            CourseTitle = course.CourseTitle,
            CourseDeliveryFormName = delivery.FormName,
            CourseDeliveryId = delivery.CourseDeliveryId,
            RoomId = roomId,
            LecturerId = lecturerId,
            StartAt = startAt,
            EndAt = endAt,
            Status = StatusScheduled,
            CourseDefaultDeliveryModeName = course.DefaultDeliveryModeName
        };
        ApplyRoomMeta(proposed, roomId, roomMeta);
        return proposed;
    }

    public static IList<ScheduleConflictItemDto> EvaluateCandidate(
        ScheduleOverlapMeetingDto proposed,
        IReadOnlyList<ScheduleOverlapMeetingDto> existingActiveRows,
        IReadOnlyDictionary<int, HashSet<string>> activeUsers,
        IReadOnlyDictionary<int, int> maxMembers,
        IReadOnlySet<DateOnly> holidays,
        bool treatRoomCapacityAsBlocking)
    {
        return ScheduleOverlapValidator.EvaluateProposedMeeting(
            proposed,
            existingActiveRows,
            activeUsers,
            maxMembers,
            holidays,
            treatHolidayAsBlocking: false,
            treatRoomCapacityAsBlocking: treatRoomCapacityAsBlocking);
    }

    private static ScheduleOverlapMeetingDto ToOverlapRow(
        ScheduleMeetingSaveItemDto item,
        ScheduleCourseGenerationContextDto course,
        IReadOnlyDictionary<int, string> formNames,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMeta,
        IReadOnlyDictionary<int, string> defaultModes,
        int overlapId)
    {
        var formName = formNames.TryGetValue(item.CourseDeliveryId, out var name)
            ? name
            : string.Empty;
        var row = new ScheduleOverlapMeetingDto
        {
            Id = overlapId,
            CourseId = item.CourseId,
            CourseCode = course.CourseCode,
            CourseTitle = course.CourseTitle,
            CourseDeliveryFormName = formName,
            CourseDeliveryId = item.CourseDeliveryId,
            RoomId = item.RoomId,
            LecturerId = item.LecturerId,
            StartAt = item.StartAt,
            EndAt = item.EndAt,
            Status = item.Status,
            CourseDefaultDeliveryModeName = defaultModes.GetValueOrDefault(
                item.CourseId,
                course.DefaultDeliveryModeName)
        };
        ApplyRoomMeta(row, item.RoomId, roomMeta);
        return row;
    }

    private static void ApplyRoomMeta(
        ScheduleOverlapMeetingDto row,
        int roomId,
        IReadOnlyDictionary<int, ScheduleRoomMetaDto> roomMeta)
    {
        if (roomMeta.TryGetValue(roomId, out var meta))
        {
            row.RoomAllowsConcurrentMeetings = meta.AllowsConcurrentMeetings;
            row.RoomCapacity = meta.Capacity;
            return;
        }

        row.RoomAllowsConcurrentMeetings = false;
        row.RoomCapacity = 0;
    }
}
