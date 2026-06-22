namespace Sklep.Models.Requests.LecturerCourses;

public class UpdateLecturerCourseGradeComponentRequest
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal MaxPoints { get; set; }
    public int SortOrder { get; set; }
    public int ComponentType { get; set; }
}
