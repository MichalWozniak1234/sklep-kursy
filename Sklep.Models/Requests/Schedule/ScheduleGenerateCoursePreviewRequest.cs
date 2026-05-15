namespace Sklep.Models.Requests.Schedule;

public class ScheduleGenerateCoursePreviewRequest
{
    public int SemesterId { get; set; }
    public bool AllowSmallerRooms { get; set; }
    public bool UseCurrentMeetings { get; set; }
    public int? PreferredCourseDeliveryId { get; set; }
    public IList<ScheduleMeetingSaveItemDto> CurrentMeetings { get; set; } = new List<ScheduleMeetingSaveItemDto>();
}
