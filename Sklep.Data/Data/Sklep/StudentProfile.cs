using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class StudentProfile : Rekord
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }
    public string StudentNumber { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string MiddleName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Pesel { get; set; } = string.Empty;
    public DateOnly? BirthDate { get; set; }
    public string ContactPhoneNumber { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public StudyMode StudyMode { get; set; } = StudyMode.Stationary;
    public StudentStatus Status { get; set; } = StudentStatus.Active;
    public int CurrentSemesterNumber { get; set; } = 1;
    public string Notes { get; set; } = string.Empty;
    public ICollection<StudentGroupMember> StudentGroupMembers { get; set; } = new List<StudentGroupMember>();
    public ICollection<CourseGroupMember> CourseGroupMembers { get; set; } = new List<CourseGroupMember>();
}
