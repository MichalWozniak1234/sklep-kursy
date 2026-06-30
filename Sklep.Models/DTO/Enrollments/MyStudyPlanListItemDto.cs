namespace Sklep.Models.DTO.Enrollments;

public class MyStudyPlanListItemDto
{
    public int Id { get; set; }
    public int Type { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string BadgeLabel { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
    public int Source { get; set; }
    public string DisplayLabel { get; set; } = string.Empty;
}
