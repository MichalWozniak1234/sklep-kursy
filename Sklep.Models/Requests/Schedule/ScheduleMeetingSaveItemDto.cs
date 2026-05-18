namespace Sklep.Models.Requests.Schedule;

public class ScheduleMeetingSaveItemDto
{
    public int? Id { get; set; }
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public int RoomId { get; set; }
    public int LecturerId { get; set; }
    public int DeliveryModeId { get; set; }
    public int? TimeGridId { get; set; }
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public int Status { get; set; }
    public string CancellationReason { get; set; } = string.Empty;
    public string ChangeReason { get; set; } = string.Empty;
    public int? RescheduledFromMeetingId { get; set; }
}
