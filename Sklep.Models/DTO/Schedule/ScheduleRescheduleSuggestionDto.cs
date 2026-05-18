namespace Sklep.Models.DTO.Schedule;

public class ScheduleRescheduleSuggestionDto
{
    public int SourceMeetingId { get; set; }
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public int RoomId { get; set; }
    public int LecturerId { get; set; }
    public int DeliveryModeId { get; set; }
    public int? TimeGridId { get; set; }
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public string Message { get; set; } = string.Empty;
}
