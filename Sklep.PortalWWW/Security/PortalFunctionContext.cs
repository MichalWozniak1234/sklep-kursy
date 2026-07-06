namespace Sklep.PortalWWW.Security;

public class PortalFunctionContext
{
    public const string HttpContextItemKey = "PortalFunctions";

    public IReadOnlyCollection<string> Functions { get; set; } = Array.Empty<string>();
}
