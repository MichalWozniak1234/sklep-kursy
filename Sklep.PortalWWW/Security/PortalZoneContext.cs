using Sklep.Models.DTO.Auth;

namespace Sklep.PortalWWW.Security;

public class PortalZoneContext
{
    public const string HttpContextItemKey = "PortalZone";

    public string Zone { get; set; } = PortalZoneNames.Public;
}
