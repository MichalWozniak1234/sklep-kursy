namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseFinalGradeRowDto
{
    public int CourseGroupMemberId { get; set; }
    public string StudentFullName { get; set; } = string.Empty;
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string CourseGroupName { get; set; } = string.Empty;
    public decimal? FinalGradeValue { get; set; }
    public string GradeLabel { get; set; } = string.Empty;
    public DateTime? IssuedAt { get; set; }
}

public class LecturerCourseFinalGradeSheetDto
{
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public string SemesterName { get; set; } = string.Empty;
    public int? SubjectEcts { get; set; }
    public string MainLecturerFullName { get; set; } = string.Empty;
    public bool CanIssueFinalGrades { get; set; }
    public IList<LecturerCourseFinalGradeRowDto> Rows { get; set; } = Array.Empty<LecturerCourseFinalGradeRowDto>();
}
