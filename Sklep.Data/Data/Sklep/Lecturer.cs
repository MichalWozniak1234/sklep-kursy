using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class Lecturer : Rekord
{
    public int Id { get; set; }
    public int? WorkerId { get; set; }
    public Worker? Worker { get; set; }
    public int? LecturerTitleId { get; set; }
    public LecturerTitle? LecturerTitle { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Biography { get; set; } = string.Empty;
    public ICollection<CourseDeliveryLecturer> CourseDeliveryLecturers { get; set; } = new List<CourseDeliveryLecturer>();
    public ICollection<CourseMeeting> CourseMeetings { get; set; } = new List<CourseMeeting>();
}
