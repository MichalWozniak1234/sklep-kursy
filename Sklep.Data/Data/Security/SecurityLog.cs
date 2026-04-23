namespace Sklep.Data.Data.Security;

public class SecurityLog
{
    public int Id { get; set; }
    public DateTime OccurredAtUtc { get; set; }
    public string EventType { get; set; } = string.Empty;
    public bool IsSuccessful { get; set; }
    public string? UserId { get; set; }
    public string UserNameOrEmail { get; set; } = string.Empty;
    public string? FailureReason { get; set; }
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
}
