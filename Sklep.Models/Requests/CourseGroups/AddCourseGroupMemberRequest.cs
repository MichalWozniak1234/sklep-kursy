namespace Sklep.Models.Requests.CourseGroups;

public class AddCourseGroupMemberRequest
{
    public int? StudentProfileId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public int? EnrollmentId { get; set; }
    public bool ImportedFromStudentGroup { get; set; }
}
