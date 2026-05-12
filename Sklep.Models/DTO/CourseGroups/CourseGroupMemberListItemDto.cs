namespace Sklep.Models.DTO.CourseGroups;

public class CourseGroupMemberListItemDto
{
    public int Id { get; set; }
    public int CourseGroupId { get; set; }
    public string CourseGroupName { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string StudentFullName { get; set; } = string.Empty;
    public string StudentEmail { get; set; } = string.Empty;
    public int? EnrollmentId { get; set; }
    public bool HasEnrollment { get; set; }
    public bool IsActive { get; set; }
    public bool ImportedFromStudentGroup { get; set; }
}
