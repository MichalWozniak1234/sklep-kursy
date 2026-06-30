using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class StudentStudyPlan : Rekord
{
    public int Id { get; set; }
    public int StudentProfileId { get; set; }
    public StudentProfile? StudentProfile { get; set; }
    public int StudyPlanId { get; set; }
    public StudyPlan? StudyPlan { get; set; }
    public int? StudentGroupId { get; set; }
    public StudentGroup? StudentGroup { get; set; }
    public bool IsPrimary { get; set; }
    public StudentStudyPlanSource Source { get; set; } = StudentStudyPlanSource.Manual;
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
    public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
}
