using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
[Route("api/portal-functions")]
public class PortalFunctionsController : IntranetBaseController
{
    private readonly IPortalFunctionService _portalFunctionService;

    public PortalFunctionsController(IPortalFunctionService portalFunctionService)
    {
        _portalFunctionService = portalFunctionService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var functions = await _portalFunctionService.GetAll();
        return Ok(functions);
    }
}
