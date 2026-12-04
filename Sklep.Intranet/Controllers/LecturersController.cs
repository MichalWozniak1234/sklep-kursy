using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class LecturersController : IntranetBaseController
{
    private readonly ILecturerService _lecturerService;

    public LecturersController(ILecturerService lecturerService)
    {
        _lecturerService = lecturerService;
    }

    [HttpGet]
    public async Task<IActionResult> GetLecturerList([FromQuery] LecturerListQuery query)
    {
        var lecturers = await _lecturerService.GetLecturerList(query);
        return Ok(lecturers);
    }

    [HttpGet("picker")]
    public async Task<IActionResult> GetLecturerPickerList([FromQuery] LecturerPickerListQuery query)
    {
        var lecturers = await _lecturerService.GetLecturerPickerList(query);
        return Ok(lecturers);
    }

    [HttpGet("picker/all")]
    public async Task<IActionResult> GetLecturerPickerItems()
    {
        var lecturers = await _lecturerService.GetLecturerPickerItems();
        return Ok(lecturers);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetLecturerForm(int id)
    {
        var lecturer = await _lecturerService.GetLecturerForm(id);

        if (lecturer is null)
        {
            return NotFound();
        }

        return Ok(lecturer);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateLecturerRequest request)
    {
        try
        {
            var lecturer = await _lecturerService.CreateLecturer(request);
            return CreatedAtAction(nameof(GetLecturerForm), new { id = lecturer.Id }, lecturer);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateLecturerRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var lecturer = await _lecturerService.UpdateLecturer(request);

            if (lecturer is null)
            {
                return NotFound();
            }

            return Ok(lecturer);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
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
            await _lecturerService.DeleteLecturer(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
