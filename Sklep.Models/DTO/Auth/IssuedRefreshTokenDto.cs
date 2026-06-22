namespace Sklep.Models.DTO.Auth;

public class IssuedRefreshTokenDto
{
    public string Token { get; set; } = string.Empty;

    public DateTime ExpiresAtUtc { get; set; }

    public DateTime IdleExpiresAtUtc { get; set; }
}
