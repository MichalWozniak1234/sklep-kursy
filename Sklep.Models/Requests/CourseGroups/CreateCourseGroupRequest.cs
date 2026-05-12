namespace Sklep.Models.Requests.CourseGroups;

public class CreateCourseGroupRequest
{
    public int CourseId { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public IList<int> StudentGroupIds { get; set; } = new List<int>();
}
