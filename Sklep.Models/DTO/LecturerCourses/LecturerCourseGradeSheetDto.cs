namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseGradeSheetDto
{
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public int? SubjectEcts { get; set; }
    public IList<LecturerCourseGradeComponentDto> Components { get; set; } = new List<LecturerCourseGradeComponentDto>();
    public IList<LecturerCourseGradeSheetRowDto> Rows { get; set; } = new List<LecturerCourseGradeSheetRowDto>();
}
