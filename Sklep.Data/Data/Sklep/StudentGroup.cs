using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class StudentGroup : Rekord
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int? CurrentSemesterNumber { get; set; }
    public string Notes { get; set; } = string.Empty;
    public int? StudyPlanId { get; set; }
    public StudyPlan? StudyPlan { get; set; }
    public int? FromSemesterNumber { get; set; }
    public int? SpecializationId { get; set; }
    public Specialization? Specialization { get; set; }
    public ICollection<StudentGroupMember> Members { get; set; } = new List<StudentGroupMember>();
    public ICollection<CourseGroupStudentGroup> CourseGroups { get; set; } = new List<CourseGroupStudentGroup>();
}
