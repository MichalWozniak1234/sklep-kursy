namespace Sklep.Models.DTO.PortalSchedule;

public class PortalScheduleMeetingItemDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public int CourseDeliveryId { get; set; }
    public string CourseDeliveryFormName { get; set; } = string.Empty;
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public string RoomName { get; set; } = string.Empty;
    public string LecturerFullName { get; set; } = string.Empty;
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public string Topic { get; set; } = string.Empty;
    public IList<string> SourceKinds { get; set; } = new List<string>();
}
