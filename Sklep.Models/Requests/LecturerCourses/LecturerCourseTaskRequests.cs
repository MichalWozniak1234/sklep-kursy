namespace Sklep.Models.Requests.LecturerCourses;

public class CreateLecturerCourseTaskRequest
{
    public int CourseDeliveryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
    public decimal? MaxPoints { get; set; }
}

public class UpdateLecturerCourseTaskRequest
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
    public decimal? MaxPoints { get; set; }
}

public class CreateLecturerCourseTestRequest
{
    public int? CourseDeliveryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
}

public class UpdateLecturerCourseTestRequest
{
    public int Id { get; set; }
    public int? CourseDeliveryId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
}
