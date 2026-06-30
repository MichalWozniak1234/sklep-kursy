using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Users;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.Admin)]
public class UsersController : IntranetBaseController
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    [HttpGet]
    public async Task<IActionResult> GetUserList([FromQuery] bool includeDeleted = false)
    {
        var users = await _userService.GetUserList(includeDeleted);
        return Ok(users);
    }

    [HttpGet("roles/available")]
    public async Task<IActionResult> GetAvailableRoles()
    {
        var roles = await _userService.GetAvailableRoles();
        return Ok(roles);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserForm(string id)
    {
        var user = await _userService.GetUserForm(id);
        if (user is null)
        {
            return NotFound();
        }

        return Ok(user);
    }

    [HttpGet("{id}/roles")]
    public async Task<IActionResult> GetRoles(string id)
    {
        var userRoles = await _userService.GetUserRoles(id);
        if (userRoles is null)
        {
            return NotFound();
        }

        return Ok(userRoles);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request)
    {
        try
        {
            var user = await _userService.CreateUser(request);
            return CreatedAtAction(nameof(GetUserForm), new { id = user.Id }, user);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] UpdateUserRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var user = await _userService.UpdateUser(request);

            if (user is null)
            {
                return NotFound();
            }

            return Ok(user);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPut("{id}/roles")]
    public async Task<IActionResult> UpdateRoles(string id, [FromBody] UpdateUserRolesRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var user = await _userService.UpdateUserRoles(request);

            if (user is null)
            {
                return NotFound();
            }

            return Ok(user);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPost("{id}/set-password")]
    public async Task<IActionResult> SetPassword(string id, [FromBody] SetUserPasswordRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            await _userService.SetPassword(request);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPost("{id}/activate")]
    public async Task<IActionResult> Activate(string id)
    {
        try
        {
            await _userService.ActivateUser(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPost("{id}/deactivate")]
    public async Task<IActionResult> Deactivate(string id)
    {
        await _userService.DeactivateUser(id);
        return Ok();
    }

    [HttpPost("{id}/confirm-email")]
    public async Task<IActionResult> ConfirmEmail(string id)
    {
        await _userService.ConfirmEmail(id);
        return Ok();
    }

    [HttpPost("{id}/unconfirm-email")]
    public async Task<IActionResult> UnconfirmEmail(string id)
    {
        await _userService.UnconfirmEmail(id);
        return Ok();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        await _userService.DeleteUser(id);
        return Ok();
    }

    [HttpPost("{id}/restore")]
    public async Task<IActionResult> Restore(string id)
    {
        await _userService.RestoreUser(id);
        return Ok();
    }
}
