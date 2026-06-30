namespace Sklep.Models.Options;

public class JwtOptions
{
    public const string SectionName = "Jwt";

    public string Key { get; set; } = string.Empty;

    public string Issuer { get; set; } = string.Empty;

    public string Audience { get; set; } = string.Empty;

    public int AccessTokenLifetimeMinutes { get; set; } = 30;

    public int RefreshTokenAbsoluteLifetimeDays { get; set; } = 14;

    public int RefreshTokenIdleTimeoutMinutes { get; set; } = 60;
}
