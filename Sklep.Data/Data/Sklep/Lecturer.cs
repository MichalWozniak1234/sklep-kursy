using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class Lecturer : Rekord
{
    public int Id { get; set; }
    public string TitlePrefix { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public ICollection<CourseDelivery> CourseDeliveries { get; set; } = new List<CourseDelivery>();
    public ICollection<CourseMeeting> CourseMeetings { get; set; } = new List<CourseMeeting>();
}
