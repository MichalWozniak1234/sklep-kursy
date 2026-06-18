namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseMeetingAttendanceSheetDto
{
    public LecturerCourseMeetingDetailDto Meeting { get; set; } = new();
    public IList<LecturerCourseMeetingAttendanceRowDto> Rows { get; set; } =
        new List<LecturerCourseMeetingAttendanceRowDto>();
    public LecturerCourseMeetingAttendanceSummaryDto Summary { get; set; } = new();
}
