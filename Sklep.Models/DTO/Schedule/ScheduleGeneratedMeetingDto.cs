namespace Sklep.Models.DTO.Schedule;

public class ScheduleGeneratedMeetingDto
{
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
}
