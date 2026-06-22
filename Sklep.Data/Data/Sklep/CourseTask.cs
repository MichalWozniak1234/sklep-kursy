using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseTask : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int CourseDeliveryId { get; set; }
    public CourseDelivery? CourseDelivery { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime? DueDate { get; set; }
    public int SortOrder { get; set; }
    public string AttachmentFileName { get; set; } = string.Empty;
    public string AttachmentUrl { get; set; } = string.Empty;
    public decimal? MaxPoints { get; set; }
    public ICollection<CourseTaskSubmission> Submissions { get; set; } = new List<CourseTaskSubmission>();
}
