using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class Semester : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public SemesterType Type { get; set; } = SemesterType.Winter;
    public int AcademicYearStart { get; set; }
    public int AcademicYearEnd { get; set; }
    public DateTime StartDate { get; set; } = DateTime.UtcNow;
    public DateTime EndDate { get; set; } = DateTime.UtcNow;
    public DateTime? EnrollmentStartAt { get; set; }
    public DateTime? EnrollmentEndAt { get; set; }
    public ICollection<Course> Courses { get; set; } = new List<Course>();
    public ICollection<TimeGridSemesterRange> TimeGridSemesterRanges { get; set; } = new List<TimeGridSemesterRange>();
}
