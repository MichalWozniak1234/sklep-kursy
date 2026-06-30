namespace Sklep.Models.Requests.LecturerCourses;

public class CreateLecturerCourseGradeComponentRequest
{
    public int CourseDeliveryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal MaxPoints { get; set; }
    public int SortOrder { get; set; }
    public int ComponentType { get; set; }
}
