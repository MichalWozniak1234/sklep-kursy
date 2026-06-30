using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class StudyPlanItem : Rekord
{
    public int Id { get; set; }
    public int StudyPlanSemesterId { get; set; }
    public StudyPlanSemester? StudyPlanSemester { get; set; }
    public int SubjectId { get; set; }
    public Subject? Subject { get; set; }
    public int? CourseId { get; set; }
    public Course? Course { get; set; }
    public int SortOrder { get; set; }
    public string AssessmentType { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public int? EctsOverride { get; set; }
    public ICollection<StudyPlanItemHour> Hours { get; set; } = new List<StudyPlanItemHour>();
}
