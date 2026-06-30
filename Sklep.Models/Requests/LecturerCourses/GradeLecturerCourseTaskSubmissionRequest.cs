namespace Sklep.Models.Requests.LecturerCourses;

public class GradeLecturerCourseTaskSubmissionRequest
{
    public decimal? EarnedPoints { get; set; }
    public bool IsPassed { get; set; }
    public string Feedback { get; set; } = string.Empty;
}
