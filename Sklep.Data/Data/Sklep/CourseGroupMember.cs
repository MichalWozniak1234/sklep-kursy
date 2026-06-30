using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class CourseGroupMember : Rekord
{
    public int Id { get; set; }
    public int CourseGroupId { get; set; }
    public CourseGroup? CourseGroup { get; set; }
    public int? StudentProfileId { get; set; }
    public StudentProfile? StudentProfile { get; set; }
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }
    public int? EnrollmentId { get; set; }
    public Enrollment? Enrollment { get; set; }
    public bool IsActive { get; set; } = true;
    public CourseGroupMemberSource Source { get; set; } = CourseGroupMemberSource.Manual;
    public bool ImportedFromStudentGroup { get; set; }
    public bool ExcludedFromStudentGroupSync { get; set; }
    public bool ExcludedFromEnrollmentSync { get; set; }
    public ICollection<CourseMeetingAttendance> MeetingAttendances { get; set; } = new List<CourseMeetingAttendance>();
    public ICollection<CourseGradeEntry> GradeEntries { get; set; } = new List<CourseGradeEntry>();
    public ICollection<CourseTaskSubmission> TaskSubmissions { get; set; } = new List<CourseTaskSubmission>();
    public ICollection<CourseFinalGrade> FinalGrades { get; set; } = new List<CourseFinalGrade>();
}
