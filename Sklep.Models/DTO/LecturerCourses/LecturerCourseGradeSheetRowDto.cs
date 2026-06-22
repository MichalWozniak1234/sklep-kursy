namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseGradeSheetRowDto
{
    public int CourseGroupMemberId { get; set; }
    public string StudentFullName { get; set; } = string.Empty;
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string CourseGroupName { get; set; } = string.Empty;
    public IList<LecturerCourseGradeEntryCellDto> Entries { get; set; } = new List<LecturerCourseGradeEntryCellDto>();
    public LecturerCourseGradeRowSummaryDto Summary { get; set; } = new();
}
