namespace Sklep.Models.Requests.CourseGroups;

public class CreateCourseGroupRequest
{
    public int CourseId { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public IList<int> StudentGroupIds { get; set; } = new List<int>();
    public IList<int> MemberStudentProfileIds { get; set; } = new List<int>();
    public IList<string> MemberUserIds { get; set; } = new List<string>();
    public IList<int> RemovedMemberIds { get; set; } = new List<int>();
    public IList<int> ExcludedStudentGroupMemberStudentProfileIds { get; set; } = new List<int>();
    public IList<string> ExcludedStudentGroupMemberUserIds { get; set; } = new List<string>();
}
