namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseMeetingListItemDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }
    public string RoomName { get; set; } = string.Empty;
    public string LecturerFullName { get; set; } = string.Empty;
    public int Status { get; set; }
    public string Topic { get; set; } = string.Empty;
    public int AttendanceRecordedCount { get; set; }
    public int AttendanceTotalCount { get; set; }
    public int PresentCount { get; set; }
    public int AbsentCount { get; set; }
    public int ExcusedCount { get; set; }
    public bool CanEditAttendance { get; set; }
}
