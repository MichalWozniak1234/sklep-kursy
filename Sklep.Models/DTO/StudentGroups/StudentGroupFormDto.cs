namespace Sklep.Models.DTO.StudentGroups;

public class StudentGroupFormDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int? CurrentSemesterNumber { get; set; }
    public string Notes { get; set; } = string.Empty;
    public IList<StudentGroupMemberListItemDto> Members { get; set; } = new List<StudentGroupMemberListItemDto>();
}
