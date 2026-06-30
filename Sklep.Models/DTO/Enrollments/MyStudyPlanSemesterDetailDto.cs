namespace Sklep.Models.DTO.Enrollments;

public class MyStudyPlanSemesterDetailDto
{
    public int PlanId { get; set; }
    public int SemesterNumber { get; set; }
    public string Label { get; set; } = string.Empty;
    public IList<MyStudyPlanItemDto> Items { get; set; } = new List<MyStudyPlanItemDto>();
}
