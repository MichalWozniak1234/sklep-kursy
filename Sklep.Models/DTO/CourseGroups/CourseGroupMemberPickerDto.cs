namespace Sklep.Models.DTO.CourseGroups;

public class CourseGroupMemberPickerDto
{
    public string UserId { get; set; } = string.Empty;
    public string StudentFullName { get; set; } = string.Empty;
    public string StudentEmail { get; set; } = string.Empty;
    public int? EnrollmentId { get; set; }
    public bool HasEnrollmentForCourse { get; set; }
    public bool IsAlreadyInCourseGroup { get; set; }
}
