namespace Sklep.Data.Data.Sklep;

public class StudyPlanSpecialization
{
    public int StudyPlanId { get; set; }
    public StudyPlan? StudyPlan { get; set; }
    public int SpecializationId { get; set; }
    public Specialization? Specialization { get; set; }
}
