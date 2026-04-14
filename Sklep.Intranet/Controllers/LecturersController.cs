using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Lecturers;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LecturersController : ControllerBase
{
    private readonly ILecturerService _lecturerService;

    public LecturersController(ILecturerService lecturerService)
    {
        _lecturerService = lecturerService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var lecturers = await _lecturerService.GetAllLecturers();
        return Ok(lecturers);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var lecturer = await _lecturerService.GetLecturer(id);

        if (lecturer is null)
        {
            return NotFound();
        }

        return Ok(lecturer);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateLecturerRequest request)
    {
        await _lecturerService.CreateLecturer(request);
        return Ok();
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateLecturerRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        await _lecturerService.UpdateLecturer(request);
        return Ok();
    }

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
