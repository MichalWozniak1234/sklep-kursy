namespace Sklep.Models.DTO.CourseGroups;

public class CourseGroupFormDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public IList<CourseGroupStudentGroupItemDto> StudentGroups { get; set; } =
        new List<CourseGroupStudentGroupItemDto>();
    public IList<CourseGroupMemberListItemDto> Members { get; set; } =
        new List<CourseGroupMemberListItemDto>();
}
