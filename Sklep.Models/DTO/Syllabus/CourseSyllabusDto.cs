namespace Sklep.Models.DTO.Syllabus;

public class CourseSyllabusDto
{
    public int CourseId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public int? Ects { get; set; }
    public decimal DurationHours { get; set; }
    public string CreditForm { get; set; } = string.Empty;
    public bool CanEdit { get; set; }
    public bool HasContent { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public IList<GradingScaleBandDto> GradingScale { get; set; } = new List<GradingScaleBandDto>();
    public IList<string> DefaultRules { get; set; } = new List<string>();
    public IList<CourseSyllabusSectionDto> Sections { get; set; } = new List<CourseSyllabusSectionDto>();
}
