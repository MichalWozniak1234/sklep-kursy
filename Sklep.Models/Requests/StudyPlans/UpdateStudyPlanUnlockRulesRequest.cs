namespace Sklep.Models.Requests.StudyPlans;

public class UpdateStudyPlanUnlockRulesRequest
{
    public int StudyPlanId { get; set; }
    public IList<int> CourseIds { get; set; } = new List<int>();
}
