namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseMeetingAttendanceSummaryDto
{
    public int TotalStudents { get; set; }
    public int RecordedCount { get; set; }
    public int PresentCount { get; set; }
    public int AbsentCount { get; set; }
    public int ExcusedCount { get; set; }
    public int UnmarkedCount { get; set; }
}
