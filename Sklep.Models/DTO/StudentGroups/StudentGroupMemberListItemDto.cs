namespace Sklep.Models.DTO.StudentGroups;

public class StudentGroupMemberListItemDto
{
    public int Id { get; set; }
    public int StudentGroupId { get; set; }
    public string StudentGroupCode { get; set; } = string.Empty;
    public int? StudentProfileId { get; set; }
    public string StudentNumber { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string StudentFullName { get; set; } = string.Empty;
    public string StudentEmail { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime JoinedAt { get; set; }
    public DateTime? LeftAt { get; set; }
    public string Notes { get; set; } = string.Empty;
}
