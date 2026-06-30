namespace Sklep.Models.DTO.LecturerCourses;

using Sklep.Models.DTO.CourseTasks;

public class LecturerCourseTaskSubmissionListItemDto
{
    public int Id { get; set; }
    public int CourseGroupMemberId { get; set; }
    public string StudentFullName { get; set; } = string.Empty;
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string CourseGroupName { get; set; } = string.Empty;
    public bool HasSubmitted { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public bool IsLate { get; set; }
    public bool HasAttachment { get; set; }
    public decimal? EarnedPoints { get; set; }
    public bool? IsPassed { get; set; }
    public DateTime? GradedAt { get; set; }
}

public class LecturerCourseTaskSubmissionDetailDto
{
    public int Id { get; set; }
    public int CourseTaskId { get; set; }
    public string TaskTitle { get; set; } = string.Empty;
    public decimal? TaskMaxPoints { get; set; }
    public int CourseGroupMemberId { get; set; }
    public string StudentFullName { get; set; } = string.Empty;
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string CourseGroupName { get; set; } = string.Empty;
    public string TextContent { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
    public bool IsLate { get; set; }
    public decimal? EarnedPoints { get; set; }
    public string Feedback { get; set; } = string.Empty;
    public bool? IsPassed { get; set; }
    public DateTime? GradedAt { get; set; }
    public IList<CourseTaskSubmissionAttachmentDto> Attachments { get; set; } =
        Array.Empty<CourseTaskSubmissionAttachmentDto>();
}

public class LecturerCourseTaskSubmissionsSummaryDto
{
    public int TaskId { get; set; }
    public string TaskTitle { get; set; } = string.Empty;
    public decimal? MaxPoints { get; set; }
    public int TotalStudents { get; set; }
    public int SubmittedCount { get; set; }
    public int GradedCount { get; set; }
    public int PendingReviewCount { get; set; }
    public IList<LecturerCourseTaskSubmissionListItemDto> Submissions { get; set; } =
        Array.Empty<LecturerCourseTaskSubmissionListItemDto>();
}
