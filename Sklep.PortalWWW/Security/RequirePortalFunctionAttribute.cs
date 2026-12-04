using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Sklep.PortalWWW.Security;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = true)]
public sealed class RequirePortalFunctionAttribute : Attribute, IAuthorizationFilter
{
    public RequirePortalFunctionAttribute(string functionCode)
    {
        FunctionCode = functionCode;
    }

    public string FunctionCode { get; }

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

        var portalFunctionContext = context.HttpContext.RequestServices.GetRequiredService<PortalFunctionContext>();
        if (portalFunctionContext.Functions.Contains(FunctionCode, StringComparer.OrdinalIgnoreCase))
        {
            return;
        }

        context.Result = new ObjectResult(new
        {
            message = "Brak wymaganej funkcji portalu do wykonania tej operacji."
        })
        {
            StatusCode = StatusCodes.Status403Forbidden
        };
    }
}
