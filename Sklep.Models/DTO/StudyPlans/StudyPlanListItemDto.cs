namespace Sklep.Models.DTO.StudyPlans;

public class StudyPlanListItemDto
{
    public int Id { get; set; }
    public int Type { get; set; }
    public string TypeLabel { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int SemesterCount { get; set; }
    public int AssignedStudentsCount { get; set; }
    public string BadgeLabel { get; set; } = string.Empty;
}
