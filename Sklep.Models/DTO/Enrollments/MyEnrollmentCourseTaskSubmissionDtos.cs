namespace Sklep.Models.DTO.Enrollments;

using Sklep.Models.DTO.CourseTasks;

public class MyEnrollmentCourseTaskSubmissionDto
{
    public int Id { get; set; }
    public string TextContent { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
    public bool IsLate { get; set; }
    public decimal? EarnedPoints { get; set; }
    public string Feedback { get; set; } = string.Empty;
    public bool? IsPassed { get; set; }
    public DateTime? GradedAt { get; set; }
    public IList<CourseTaskSubmissionAttachmentDto> Attachments { get; set; } =
        Array.Empty<CourseTaskSubmissionAttachmentDto>();
}

public enum MyEnrollmentCourseTaskSubmissionStatus
{
    NotSubmitted = 0,
    Submitted = 1,
    Graded = 2
}
