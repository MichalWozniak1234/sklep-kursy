namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentCourseDetailDto
{
    public int EnrollmentId { get; set; }
    public int CourseId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string SubjectTitle { get; set; } = string.Empty;
    public string SemesterName { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public DateTime ActivatedAt { get; set; }
    public decimal ProgressPercentage { get; set; }
    public bool IsCertified { get; set; }
    public bool IsTranscriptAvailable { get; set; }
    public bool HasSyllabus { get; set; }
    public IList<MyEnrollmentCourseDeliveryDto> Deliveries { get; set; } =
        new List<MyEnrollmentCourseDeliveryDto>();
}
