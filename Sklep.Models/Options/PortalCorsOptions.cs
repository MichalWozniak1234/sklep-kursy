namespace Sklep.Models.Options;

public class PortalCorsOptions
{
    public const string SectionName = "Cors";

    public string[] AllowedOrigins { get; set; } = [];
}
