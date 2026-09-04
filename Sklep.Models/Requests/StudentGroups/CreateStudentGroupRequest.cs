namespace Sklep.Models.Requests.StudentGroups;

public class CreateStudentGroupRequest
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int? CurrentSemesterNumber { get; set; }
    public string Notes { get; set; } = string.Empty;
    public int? StudyPlanId { get; set; }
    public int? FromSemesterNumber { get; set; }
    public int? SpecializationId { get; set; }
    public IList<int> MemberStudentProfileIds { get; set; } = new List<int>();
    public IList<string> MemberUserIds { get; set; } = new List<string>();
    public IList<int> RemovedMemberIds { get; set; } = new List<int>();
}
