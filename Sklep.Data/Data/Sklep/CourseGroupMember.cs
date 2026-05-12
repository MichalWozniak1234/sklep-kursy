using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseGroupMember : Rekord
{
    public int Id { get; set; }
    public int CourseGroupId { get; set; }
    public CourseGroup? CourseGroup { get; set; }
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }
    public int? EnrollmentId { get; set; }
    public Enrollment? Enrollment { get; set; }
    public bool IsActive { get; set; } = true;
    public bool ImportedFromStudentGroup { get; set; }
}
