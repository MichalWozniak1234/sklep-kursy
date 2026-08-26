using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseSyllabus : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public string CreditForm { get; set; } = string.Empty;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public int? UpdatedByLecturerId { get; set; }
    public Lecturer? UpdatedByLecturer { get; set; }
    public ICollection<CourseSyllabusSection> Sections { get; set; } = new List<CourseSyllabusSection>();
}
