using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class CourseMeetingAttendance : Rekord
{
    public int Id { get; set; }
    public int CourseMeetingId { get; set; }
    public CourseMeeting? CourseMeeting { get; set; }
    public int CourseGroupMemberId { get; set; }
    public CourseGroupMember? CourseGroupMember { get; set; }
    public AttendanceStatus Status { get; set; }
    public string Notes { get; set; } = string.Empty;
    public int RecordedByLecturerId { get; set; }
    public Lecturer? RecordedByLecturer { get; set; }
    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
}
