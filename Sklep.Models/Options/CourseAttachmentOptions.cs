namespace Sklep.Models.Options;

public class CourseAttachmentOptions
{
    public const string SectionName = "CourseAttachments";

    public string StoragePath { get; set; } = "../Uploads/CourseAttachments";

    public string PublicPath { get; set; } = "/uploads/course-attachments";

    public long MaxFileSizeBytes { get; set; } = 20 * 1024 * 1024;
}
