using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class PortalNotification : Rekord
{
    public int Id { get; set; }
    public string RecipientUserId { get; set; } = string.Empty;
    public User? RecipientUser { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string LinkUrl { get; set; } = string.Empty;
    public string SourceType { get; set; } = string.Empty;
    public int? SourceId { get; set; }
    public int? CourseId { get; set; }
    public int? CourseTaskId { get; set; }
    public int? CourseTestId { get; set; }
    public int? OrderId { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? ReadAtUtc { get; set; }
}
