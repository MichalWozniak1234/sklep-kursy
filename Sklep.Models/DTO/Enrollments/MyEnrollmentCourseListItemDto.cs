namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentCourseListItemDto
{
    public int EnrollmentId { get; set; }
    public int CourseId { get; set; }
    public int SubjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public int DurationMinutes { get; set; }
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    /// <summary>Course.Status (not enrollment status). Completed = 5 (Zakończone).</summary>
    public int CourseStatus { get; set; }
    public DateTime ActivatedAt { get; set; }
    public decimal ProgressPercentage { get; set; }
    public int? SemesterId { get; set; }
    public int Source { get; set; }
    /// <summary>True when access comes from CourseGroupMembers, not a purchased/study-plan enrollment row.</summary>
    public bool IsFromCourseGroup { get; set; }
    public IList<MyEnrollmentCourseDeliveryDto> Deliveries { get; set; } =
        new List<MyEnrollmentCourseDeliveryDto>();
}
