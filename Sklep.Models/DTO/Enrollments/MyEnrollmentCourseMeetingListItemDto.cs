namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentCourseMeetingListItemDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public string RoomName { get; set; } = string.Empty;
    public string LecturerFullName { get; set; } = string.Empty;
    public int MeetingStatus { get; set; }
    public string Topic { get; set; } = string.Empty;
    public int? MyAttendanceStatus { get; set; }
    public string MyAttendanceNotes { get; set; } = string.Empty;
}
