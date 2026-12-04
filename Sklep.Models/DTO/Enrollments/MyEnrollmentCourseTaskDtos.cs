namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentCourseTaskListItemDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public bool HasAttachment { get; set; }
    public int SubmissionStatus { get; set; }
    public bool? IsPassed { get; set; }
    public decimal? EarnedPoints { get; set; }
    public decimal? MaxPoints { get; set; }
    public DateTime? SubmittedAt { get; set; }
    public DateTime? GradedAt { get; set; }
}

public sealed class MyEnrollmentCourseTaskListResultDto
{
    public IList<MyEnrollmentCourseTaskListItemDto> Items { get; set; } =
        new List<MyEnrollmentCourseTaskListItemDto>();

    public int TotalCount { get; set; }

    public int Page { get; set; } = 1;

    public int PageSize { get; set; }

    public int TotalPages =>
        PageSize <= 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);
}

public class MyEnrollmentCourseTaskDetailDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public string AttachmentFileName { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;
    public decimal? MaxPoints { get; set; }
    public int SubmissionStatus { get; set; }
    public MyEnrollmentCourseTaskSubmissionDto? MySubmission { get; set; }
}

public class MyEnrollmentCourseTestListItemDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public int? CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
    public bool HasAttachment { get; set; }
}

public class MyEnrollmentCourseTestDetailDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public int? CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
    public string AttachmentFileName { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;
}
