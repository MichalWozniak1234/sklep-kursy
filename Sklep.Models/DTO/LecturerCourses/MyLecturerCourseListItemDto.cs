namespace Sklep.Models.DTO.LecturerCourses;

public class MyLecturerCourseListItemDto
{
    public int CourseId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public int DurationMinutes { get; set; }
    public int SemesterId { get; set; }
    public string SemesterName { get; set; } = string.Empty;
    public int EnrolledStudentsCount { get; set; }
    public string TeachingRoleLabel { get; set; } = string.Empty;
}
