namespace Sklep.Models.DTO.StudyPlans;

public class StudyPlanUnlockRuleDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
}
