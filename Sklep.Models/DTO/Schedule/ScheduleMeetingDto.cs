namespace Sklep.Models.DTO.Schedule;

public class ScheduleMeetingDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public int CourseDeliveryId { get; set; }
    public string CourseDeliveryFormName { get; set; } = string.Empty;
    public int RoomId { get; set; }
    public string RoomName { get; set; } = string.Empty;
    public int LecturerId { get; set; }
    public string LecturerFullName { get; set; } = string.Empty;
    public int DeliveryModeId { get; set; }
    public string DeliveryModeName { get; set; } = string.Empty;
    public int? TimeGridId { get; set; }
    public string TimeGridName { get; set; } = string.Empty;
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public int Status { get; set; }
    public string CancellationReason { get; set; } = string.Empty;
    public string ChangeReason { get; set; } = string.Empty;
    public int? RescheduledFromMeetingId { get; set; }
    public string Topic { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}
