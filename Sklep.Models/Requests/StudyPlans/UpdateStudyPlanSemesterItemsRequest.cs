namespace Sklep.Models.Requests.StudyPlans;

public class UpdateStudyPlanSemesterItemsRequest
{
    public int StudyPlanId { get; set; }
    public int SemesterNumber { get; set; }
    public IList<StudyPlanItemRequest> Items { get; set; } = new List<StudyPlanItemRequest>();
}
