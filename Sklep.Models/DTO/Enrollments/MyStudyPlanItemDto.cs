namespace Sklep.Models.DTO.Enrollments;

public class MyStudyPlanItemDto
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public int? Ects { get; set; }
    public string AssessmentType { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public int? CourseId { get; set; }
    public string EnrollmentStatus { get; set; } = string.Empty;
    public IList<MyStudyPlanItemHourDto> HoursBreakdown { get; set; } = new List<MyStudyPlanItemHourDto>();
}
