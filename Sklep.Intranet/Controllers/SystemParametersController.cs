using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.SystemParameters;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class SystemParametersController : IntranetBaseController
{
    private readonly ISystemParameterService _systemParameterService;

    public SystemParametersController(ISystemParameterService systemParameterService)
    {
        _systemParameterService = systemParameterService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var parameters = await _systemParameterService.GetAllSystemParameters();
        return Ok(parameters);
    }

    [HttpGet("{key}")]
    public async Task<IActionResult> GetByKey(string key)
    {
        var parameter = await _systemParameterService.GetSystemParameterByKey(key);
        return parameter is null ? NotFound() : Ok(parameter);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateSystemParameterRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            await _systemParameterService.UpdateSystemParameter(request);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
