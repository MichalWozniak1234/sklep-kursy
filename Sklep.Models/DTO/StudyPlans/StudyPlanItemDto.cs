namespace Sklep.Models.DTO.StudyPlans;

public class StudyPlanItemDto
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public string SubjectCode { get; set; } = string.Empty;
    public string SubjectTitle { get; set; } = string.Empty;
    public int? CourseId { get; set; }
    public string? CourseTitle { get; set; }
    public int? CourseSemesterId { get; set; }
    public string? CourseSemesterName { get; set; }
    public int SortOrder { get; set; }
    public string Language { get; set; } = string.Empty;
    public int? EctsOverride { get; set; }
    public int? Ects { get; set; }
    public IList<StudyPlanItemHourDto> Hours { get; set; } = new List<StudyPlanItemHourDto>();
}
