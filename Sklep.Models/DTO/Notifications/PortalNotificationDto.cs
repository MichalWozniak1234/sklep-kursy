namespace Sklep.Models.DTO.Notifications;

public class PortalNotificationDto
{
    public int Id { get; set; }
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
    public DateTime CreatedAtUtc { get; set; }
    public DateTime? ReadAtUtc { get; set; }
    public bool IsRead => ReadAtUtc.HasValue;
}
