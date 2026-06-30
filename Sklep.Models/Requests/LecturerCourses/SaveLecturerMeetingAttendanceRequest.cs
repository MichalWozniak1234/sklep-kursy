namespace Sklep.Models.Requests.LecturerCourses;

public class SaveLecturerMeetingAttendanceRequest
{
    public IList<SaveLecturerMeetingAttendanceRowRequest> Rows { get; set; } =
        new List<SaveLecturerMeetingAttendanceRowRequest>();
}

public class SaveLecturerMeetingAttendanceRowRequest
{
    public int CourseGroupMemberId { get; set; }
    public int? Status { get; set; }
    public string Notes { get; set; } = string.Empty;
}
