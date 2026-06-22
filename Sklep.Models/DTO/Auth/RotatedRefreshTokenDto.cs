namespace Sklep.Models.DTO.Auth;

public class RotatedRefreshTokenDto
{
    public string UserId { get; set; } = string.Empty;

    public string Token { get; set; } = string.Empty;

    public DateTime ExpiresAtUtc { get; set; }

    public DateTime IdleExpiresAtUtc { get; set; }
}
