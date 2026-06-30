namespace Sklep.Models.Requests.StudyPlans;

public class AssignStudentsToStudyPlanRequest
{
    public int StudyPlanId { get; set; }
    public IList<int> StudentProfileIds { get; set; } = new List<int>();
    public int? PrimaryStudentProfileId { get; set; }
}
