using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class DeliveryMode : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ICollection<Course> DefaultCourses { get; set; } = new List<Course>();
    public ICollection<CourseMeeting> Meetings { get; set; } = new List<CourseMeeting>();
    public ICollection<StudyPlan> StudyPlans { get; set; } = new List<StudyPlan>();
}
