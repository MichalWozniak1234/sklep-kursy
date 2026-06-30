namespace Sklep.Models.DTO.Schedule;

/// <summary>
/// Lekki rekord do walidacji kolizji (spotkania w oknie czasu w semestrze).
/// </summary>
public class ScheduleOverlapMeetingDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseDeliveryFormName { get; set; } = string.Empty;
    public int CourseDeliveryId { get; set; }
    public int RoomId { get; set; }
    public bool RoomAllowsConcurrentMeetings { get; set; }
    public int RoomCapacity { get; set; }
    public int LecturerId { get; set; }
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public int Status { get; set; }
    public string CourseDefaultDeliveryModeName { get; set; } = string.Empty;
}
