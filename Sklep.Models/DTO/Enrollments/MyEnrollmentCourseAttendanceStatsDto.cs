namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentCourseAttendanceStatsDto
{
    public int MeetingsCount { get; set; }
    public int PresentCount { get; set; }
    public int AbsenceCount { get; set; }
    public int ExcusedCount { get; set; }
    public int UnmarkedCount { get; set; }
}
