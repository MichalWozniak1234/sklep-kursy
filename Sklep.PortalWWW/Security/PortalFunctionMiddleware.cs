using Sklep.Models.DTO.Auth;

namespace Sklep.PortalWWW.Security;

public class PortalFunctionMiddleware
{
    private readonly RequestDelegate _next;

    public PortalFunctionMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext httpContext, PortalFunctionContext portalFunctionContext)
    {
        var functions = httpContext.User
            .FindAll(PortalFunctionClaimTypes.PortalFunction)
            .Select(claim => claim.Value)
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        portalFunctionContext.Functions = functions;
        httpContext.Items[PortalFunctionContext.HttpContextItemKey] = functions;

        await _next(httpContext);
    }
}
