namespace Sklep.Models.Requests.Notifications;

public class CreatePortalNotificationRequest
{
    public string RecipientUserId { get; set; } = string.Empty;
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
}
