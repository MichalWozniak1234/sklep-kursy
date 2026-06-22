namespace Sklep.Models.DTO.CourseTasks;

public class CourseTaskSubmissionAttachmentDto
{
    public int Id { get; set; }
    public string AttachmentFileName { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; }
}
