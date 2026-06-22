namespace Sklep.Models.Options;

public class PortalSecurityOptions
{
    public const string SectionName = "PortalSecurity";

    public string PaymentWebhookSecret { get; set; } = string.Empty;

    public int AuthPermitLimitPerWindow { get; set; } = 100;

    public int AuthWindowMinutes { get; set; } = 15;
}
