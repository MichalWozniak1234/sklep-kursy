namespace Sklep.Models.DTO.Students;

public class StudentListItemDto
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string StudentNumber { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public int StudyMode { get; set; }
    public string StudyModeLabel { get; set; } = string.Empty;
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public int CurrentSemesterNumber { get; set; }
    public bool IsUserActive { get; set; }
    public bool IsEmailConfirmed { get; set; }
}
