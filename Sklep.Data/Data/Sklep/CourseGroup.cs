using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseGroup : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public ICollection<CourseGroupStudentGroup> StudentGroups { get; set; } = new List<CourseGroupStudentGroup>();
    public ICollection<CourseGroupMember> Members { get; set; } = new List<CourseGroupMember>();
}
