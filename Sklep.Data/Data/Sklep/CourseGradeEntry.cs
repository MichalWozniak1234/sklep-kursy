using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseGradeEntry : Rekord
{
    public int Id { get; set; }
    public int CourseGradeComponentId { get; set; }
    public CourseGradeComponent? CourseGradeComponent { get; set; }
    public int CourseGroupMemberId { get; set; }
    public CourseGroupMember? CourseGroupMember { get; set; }
    public decimal EarnedPoints { get; set; }
    public int RecordedByLecturerId { get; set; }
    public Lecturer? RecordedByLecturer { get; set; }
    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
}
