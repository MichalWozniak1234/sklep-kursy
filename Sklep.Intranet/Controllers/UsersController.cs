using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Users;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    public UsersController(IUserService userService)
    {
        _userService = userService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool includeDeleted = false)
    {
        var users = await _userService.GetAllUsers(includeDeleted);
        return Ok(users);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var user = await _userService.GetUser(id);
        if (user is null)
        {
            return NotFound();
        }

        return Ok(user);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request)
    {
        try
        {
            await _userService.CreateUser(request);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            await _userService.UpdateUser(request);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPost("{id:int}/set-password")]
    public async Task<IActionResult> SetPassword(int id, [FromBody] SetUserPasswordRequest request)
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

    [HttpPost("{id:int}/activate")]
    public async Task<IActionResult> Activate(int id)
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

    [HttpPost("{id:int}/deactivate")]
    public async Task<IActionResult> Deactivate(int id)
    {
        await _userService.DeactivateUser(id);
        return Ok();
    }

    [HttpPost("{id:int}/confirm-email")]
    public async Task<IActionResult> ConfirmEmail(int id)
    {
        await _userService.ConfirmEmail(id);
        return Ok();
    }

    [HttpPost("{id:int}/unconfirm-email")]
    public async Task<IActionResult> UnconfirmEmail(int id)
    {
        await _userService.UnconfirmEmail(id);
        return Ok();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _userService.DeleteUser(id);
        return Ok();
    }

    [HttpPost("{id:int}/restore")]
    public async Task<IActionResult> Restore(int id)
    {
        await _userService.RestoreUser(id);
        return Ok();
    }
}
