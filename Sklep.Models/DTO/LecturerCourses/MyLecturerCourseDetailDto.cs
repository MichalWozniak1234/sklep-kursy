namespace Sklep.Models.DTO.LecturerCourses;

public class MyLecturerCourseDetailDto
{
    public int CourseId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string SubjectTitle { get; set; } = string.Empty;
    public string SemesterName { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int EnrolledStudentsCount { get; set; }
    public bool IsCertified { get; set; }
    public bool IsTranscriptAvailable { get; set; }
    public bool HasSyllabus { get; set; }
    public string TeachingRoleLabel { get; set; } = string.Empty;
    public bool IsMainLecturer { get; set; }
    public IList<MyLecturerCourseDeliveryDto> Deliveries { get; set; } =
        new List<MyLecturerCourseDeliveryDto>();
}
