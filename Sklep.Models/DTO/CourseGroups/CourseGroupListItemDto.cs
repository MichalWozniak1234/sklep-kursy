namespace Sklep.Models.DTO.CourseGroups;

public class CourseGroupListItemDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int StudentGroupCount { get; set; }
    public int MemberCount { get; set; }
    public int ActiveMemberCount { get; set; }
    public bool IsActive { get; set; }
}
