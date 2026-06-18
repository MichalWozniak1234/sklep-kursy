namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseMeetingAttendanceRowDto
{
    public int CourseGroupMemberId { get; set; }
    public string StudentFullName { get; set; } = string.Empty;
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string CourseGroupName { get; set; } = string.Empty;
    public int? Status { get; set; }
    public string Notes { get; set; } = string.Empty;
}
