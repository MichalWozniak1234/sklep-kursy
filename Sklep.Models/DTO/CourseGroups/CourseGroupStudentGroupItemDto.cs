namespace Sklep.Models.DTO.CourseGroups;

public class CourseGroupStudentGroupItemDto
{
    public int Id { get; set; }
    public int CourseGroupId { get; set; }
    public int StudentGroupId { get; set; }
    public string StudentGroupCode { get; set; } = string.Empty;
    public string StudentGroupName { get; set; } = string.Empty;
}
