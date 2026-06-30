namespace Sklep.Models.DTO.LecturerCourses;

public class LecturerCourseTaskListItemDto
{
    public int Id { get; set; }
    public int CourseDeliveryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
    public bool HasAttachment { get; set; }
    public int SubmittedCount { get; set; }
    public int PendingReviewCount { get; set; }
}

public class LecturerCourseTaskDetailDto
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public string FormName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
    public string AttachmentFileName { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;
    public decimal? MaxPoints { get; set; }
}

public class LecturerCourseTestListItemDto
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

public class LecturerCourseTestDetailDto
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
