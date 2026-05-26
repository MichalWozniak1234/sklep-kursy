using Sklep.Interfaces.Context;

namespace Sklep.PortalWWW.Security;

public class HttpRequestContext : IRequestContext
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public HttpRequestContext(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public string? IpAddress => Normalize(_httpContextAccessor.HttpContext?.Connection.RemoteIpAddress?.ToString());

    public string? UserAgent => Normalize(_httpContextAccessor.HttpContext?.Request.Headers.UserAgent.ToString());

    private static string? Normalize(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? null : value;
    }
}
