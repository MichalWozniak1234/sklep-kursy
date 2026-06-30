namespace Sklep.Models.Requests.Students;

public class UpdateStudentRequest
{
    public int Id { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public bool IsEmailConfirmed { get; set; }
    public bool IsUserActive { get; set; }
    public string StudentNumber { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string MiddleName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Pesel { get; set; } = string.Empty;
    public DateOnly? BirthDate { get; set; }
    public string ContactPhoneNumber { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public int StudyMode { get; set; }
    public int Status { get; set; }
    public int CurrentSemesterNumber { get; set; }
    public string Notes { get; set; } = string.Empty;
    public int? PrimaryStudyPlanId { get; set; }
}
