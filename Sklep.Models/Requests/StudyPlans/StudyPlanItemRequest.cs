namespace Sklep.Models.Requests.StudyPlans;

public class StudyPlanItemRequest
{
    public int SubjectId { get; set; }
    public int? CourseId { get; set; }
    public int SortOrder { get; set; }
    public string AssessmentType { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public int? EctsOverride { get; set; }
    public IList<StudyPlanItemHourRequest> Hours { get; set; } = new List<StudyPlanItemHourRequest>();
}
