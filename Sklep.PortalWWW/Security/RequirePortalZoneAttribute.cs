using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Sklep.Models.DTO.Auth;

namespace Sklep.PortalWWW.Security;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = true)]
public sealed class RequirePortalZoneAttribute : Attribute, IAuthorizationFilter
{
    public RequirePortalZoneAttribute(string zone)
    {
        Zone = zone;
    }

    public string Zone { get; }

    public void OnAuthorization(AuthorizationFilterContext context)
    {
        if (context.ActionDescriptor.EndpointMetadata.Any(metadata => metadata is IAllowAnonymous))
        {
            return;
        }

        if (context.HttpContext.User.Identity?.IsAuthenticated != true)
        {
            return;
        }

        var portalZoneContext = context.HttpContext.RequestServices.GetRequiredService<PortalZoneContext>();
        if (portalZoneContext.Zone == Zone)
        {
            return;
        }

        context.Result = new ObjectResult(new
        {
            message = Zone switch
            {
                PortalZoneNames.Student => "Ta strefa konta nie ma dostępu do zasobów studenta.",
                PortalZoneNames.Employee => "Ta strefa konta nie ma dostępu do zasobów prowadzącego.",
                _ => "Brak uprawnień do tego zasobu."
            }
        })
        {
            StatusCode = StatusCodes.Status403Forbidden
        };
    }
}
