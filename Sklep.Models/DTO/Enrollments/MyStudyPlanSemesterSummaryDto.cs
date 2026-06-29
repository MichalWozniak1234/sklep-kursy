namespace Sklep.Models.DTO.Enrollments;

public class MyStudyPlanSemesterSummaryDto
{
    public int SemesterNumber { get; set; }
    public string Label { get; set; } = string.Empty;
    public int ItemsCount { get; set; }
}
