using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.LecturerTitles;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class LecturerTitlesController : IntranetBaseController
{
    private readonly ILecturerTitleService _lecturerTitleService;

    public LecturerTitlesController(ILecturerTitleService lecturerTitleService)
    {
        _lecturerTitleService = lecturerTitleService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _lecturerTitleService.GetAllLecturerTitles();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _lecturerTitleService.GetLecturerTitle(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateLecturerTitleRequest request)
    {
        try
        {
            var lecturerTitle = await _lecturerTitleService.CreateLecturerTitle(request);
            return CreatedAtAction(nameof(GetById), new { id = lecturerTitle.Id }, lecturerTitle);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateLecturerTitleRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var lecturerTitle = await _lecturerTitleService.UpdateLecturerTitle(request);

            if (lecturerTitle is null)
            {
                return NotFound();
            }

            return Ok(lecturerTitle);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _lecturerTitleService.DeleteLecturerTitle(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
