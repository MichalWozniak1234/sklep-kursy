namespace Sklep.Data.Data.Sklep;

public class MobileLoginTicket
{
    public int Id { get; set; }
    public string CodeHash { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string CodeChallenge { get; set; } = string.Empty;
    public string RedirectUri { get; set; } = string.Empty;
    public DateTime ExpiresAtUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime? UsedAtUtc { get; set; }
}
