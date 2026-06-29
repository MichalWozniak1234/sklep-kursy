using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class StudyPlanSemester : Rekord
{
    public int Id { get; set; }
    public int StudyPlanId { get; set; }
    public StudyPlan? StudyPlan { get; set; }
    public int SemesterNumber { get; set; }
    public string? Name { get; set; }
    public ICollection<StudyPlanItem> Items { get; set; } = new List<StudyPlanItem>();
}
