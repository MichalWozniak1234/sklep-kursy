namespace Sklep.Models.DTO.StudentGroups;

public class StudentGroupListItemDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int? CurrentSemesterNumber { get; set; }
    public int MemberCount { get; set; }
    public int ActiveMemberCount { get; set; }
    public bool IsActive { get; set; }
}
