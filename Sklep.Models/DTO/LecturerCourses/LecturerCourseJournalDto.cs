namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseJournalGradeItemDto
{
    public int ComponentId { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal MaxPoints { get; set; }
    public decimal? EarnedPoints { get; set; }
    public DateTime? RecordedAt { get; set; }
    public bool IsFromTask { get; set; }
}

public class LecturerCourseJournalAttendanceItemDto
{
    public int MeetingId { get; set; }
    public string MeetingLabel { get; set; } = string.Empty;
    public DateTime StartAt { get; set; }
    public int? Status { get; set; }
    public DateTime? RecordedAt { get; set; }
}

public class LecturerCourseJournalStudentRowDto
{
    public int CourseGroupMemberId { get; set; }
    public string StudentFullName { get; set; } = string.Empty;
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string CourseGroupName { get; set; } = string.Empty;
    public decimal TotalEarned { get; set; }
    public IList<LecturerCourseJournalGradeItemDto> Grades { get; set; } =
        Array.Empty<LecturerCourseJournalGradeItemDto>();
    public IList<LecturerCourseJournalAttendanceItemDto> Attendance { get; set; } =
        Array.Empty<LecturerCourseJournalAttendanceItemDto>();
}

public class LecturerCourseJournalDto
{
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public IList<LecturerCourseJournalStudentRowDto> Students { get; set; } =
        Array.Empty<LecturerCourseJournalStudentRowDto>();
    public int Page { get; set; } = 1;
    public int PageSize { get; set; }
    public int TotalCount { get; set; }
    public int TotalPages =>
        PageSize <= 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);
}
