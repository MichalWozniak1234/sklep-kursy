namespace Sklep.Data.Data.Sklep;

public class RefreshToken
{
    public int Id { get; set; }
    public string TokenHash { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime ExpiresAtUtc { get; set; }
    public DateTime IdleExpiresAtUtc { get; set; }
    public DateTime? RevokedAtUtc { get; set; }
}
