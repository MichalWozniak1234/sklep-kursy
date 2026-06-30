namespace Sklep.Models.DTO.StudyPlans;

public class StudyPlanSemesterDto
{
    public int Id { get; set; }
    public int SemesterNumber { get; set; }
    public string? Name { get; set; }
    public IList<StudyPlanItemDto> Items { get; set; } = new List<StudyPlanItemDto>();
}
