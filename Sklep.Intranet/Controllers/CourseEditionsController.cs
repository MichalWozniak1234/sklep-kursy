using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.CourseEditions;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CourseEditionsController : ControllerBase
{
    private readonly ICourseEditionService _courseEditionService;

    public CourseEditionsController(ICourseEditionService courseEditionService)
    {
        _courseEditionService = courseEditionService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var courseEditions = await _courseEditionService.GetAllCourseEditions();
        return Ok(courseEditions);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var courseEdition = await _courseEditionService.GetCourseEdition(id);

        if (courseEdition is null)
        {
            return NotFound();
        }

        return Ok(courseEdition);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCourseEditionRequest request)
    {
        try
        {
            await _courseEditionService.CreateCourseEdition(request);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseEditionRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            await _courseEditionService.UpdateCourseEdition(request);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _courseEditionService.DeleteCourseEdition(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
