namespace Sklep.Models.Requests.Students;

public class CreateStudentRequest
{
    public string UserId { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public bool IsEmailConfirmed { get; set; } = true;
    public bool IsUserActive { get; set; } = true;
    public string StudentNumber { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string MiddleName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Pesel { get; set; } = string.Empty;
    public DateOnly? BirthDate { get; set; }
    public string ContactPhoneNumber { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public int StudyMode { get; set; } = 1;
    public int Status { get; set; } = 1;
    public int CurrentSemesterNumber { get; set; } = 1;
    public string Notes { get; set; } = string.Empty;
}
