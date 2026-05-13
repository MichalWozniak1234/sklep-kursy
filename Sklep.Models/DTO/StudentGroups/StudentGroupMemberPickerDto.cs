namespace Sklep.Models.DTO.StudentGroups;

public class StudentGroupMemberPickerDto
{
    public int StudentProfileId { get; set; }
    public string UserId { get; set; } = string.Empty;
    public string StudentNumber { get; set; } = string.Empty;
    public string StudentFullName { get; set; } = string.Empty;
    public string StudentEmail { get; set; } = string.Empty;
    public bool IsAlreadyInGroup { get; set; }
}
