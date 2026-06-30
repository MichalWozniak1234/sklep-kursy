using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class StudyPlanUnlockRule : Rekord
{
    public int Id { get; set; }
    public int StudyPlanId { get; set; }
    public StudyPlan? StudyPlan { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
}
