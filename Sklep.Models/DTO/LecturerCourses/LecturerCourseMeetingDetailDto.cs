namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseMeetingDetailDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public string RoomName { get; set; } = string.Empty;
    public string LecturerFullName { get; set; } = string.Empty;
    public string DeliveryModeName { get; set; } = string.Empty;
    public int Status { get; set; }
    public string Topic { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public bool CanEditAttendance { get; set; }
}
