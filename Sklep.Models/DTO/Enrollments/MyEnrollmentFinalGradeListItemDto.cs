namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentFinalGradeListItemDto
{
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public string SemesterName { get; set; } = string.Empty;
    public int? ProgramSemesterNumber { get; set; }
    public int? SubjectEcts { get; set; }
    public string MainLecturerFullName { get; set; } = string.Empty;
    public decimal? FinalGradeValue { get; set; }
    public string GradeLabel { get; set; } = string.Empty;
    public string GradeDisplay { get; set; } = string.Empty;
    public DateTime? IssuedAt { get; set; }
    public bool IsIssued { get; set; }
}
