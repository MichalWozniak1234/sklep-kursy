namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseGradeComponentDto
{
    public int Id { get; set; }
    public int CourseDeliveryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal MaxPoints { get; set; }
    public int SortOrder { get; set; }
    public int ComponentType { get; set; }
    public bool IsFromTask { get; set; }
}
