using System.Security.Claims;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Models.DTO.Auth;

namespace Sklep.PortalWWW.Security;

public class PortalZoneMiddleware
{
    private readonly RequestDelegate _next;

    public PortalZoneMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext httpContext, PortalZoneContext portalZoneContext)
    {
        var zone = ResolveZone(httpContext.User);

        portalZoneContext.Zone = zone;
        httpContext.Items[PortalZoneContext.HttpContextItemKey] = zone;
        httpContext.Response.Headers["X-Portal-Zone"] = zone;

        await _next(httpContext);
    }

    private static string ResolveZone(ClaimsPrincipal user)
    {
        if (user.Identity?.IsAuthenticated != true)
        {
            return PortalZoneNames.Public;
        }

        var portalZoneClaim = user.FindFirst("portal_zone")?.Value;
        if (IsKnownZone(portalZoneClaim))
        {
            return portalZoneClaim!;
        }

        if (user.IsInRole(RoleNames.Student))
        {
            return PortalZoneNames.Student;
        }

        if (user.IsInRole(RoleNames.Admin))
        {
            return PortalZoneNames.Admin;
        }

        if (user.IsInRole(RoleNames.Employee))
        {
            return PortalZoneNames.Employee;
        }

        if (user.IsInRole(RoleNames.Customer))
        {
            return PortalZoneNames.Customer;
        }

        return PortalZoneNames.Public;
    }

    private static bool IsKnownZone(string? zone)
    {
        return zone is PortalZoneNames.Student
            or PortalZoneNames.Admin
            or PortalZoneNames.Employee
            or PortalZoneNames.Customer
            or PortalZoneNames.Public;
    }
}
