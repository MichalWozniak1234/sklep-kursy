using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseTaskSubmissionAttachment : Rekord
{
    public int Id { get; set; }
    public int CourseTaskSubmissionId { get; set; }
    public CourseTaskSubmission? CourseTaskSubmission { get; set; }
    public string AttachmentFileName { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;
    public DateTime UploadedAt { get; set; }
}
