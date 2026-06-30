using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseFinalGrade : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int CourseGroupMemberId { get; set; }
    public CourseGroupMember? CourseGroupMember { get; set; }
    public decimal FinalGradeValue { get; set; }
    public string GradeLabel { get; set; } = string.Empty;
    public DateTime IssuedAt { get; set; }
    public int IssuedByLecturerId { get; set; }
    public Lecturer? IssuedByLecturer { get; set; }
}
