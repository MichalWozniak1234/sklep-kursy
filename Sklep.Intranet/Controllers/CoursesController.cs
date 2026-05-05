using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Course;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.Backoffice)]
public class CoursesController : IntranetBaseController
{
    private readonly Lazy<ICourseService> _courseService;

    public CoursesController(IServiceProvider serviceProvider)
    {
        _courseService = serviceProvider.GetRequiredService<Lazy<ICourseService>>();
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var courses = await _courseService.Value.GetAllCourses();
        return Ok(courses);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var course = await _courseService.Value.GetCourse(id);

        if (course is null)
        {
            return NotFound();
        }

        return Ok(course);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCourseRequest request)
    {
        try
        {
            var course = await _courseService.Value.CreateCourse(request);
            return CreatedAtAction(nameof(GetById), new { id = course.Id }, course);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var course = await _courseService.Value.UpdateCourse(request);

            if (course is null)
            {
                return NotFound();
            }

            return Ok(course);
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
            await _courseService.Value.DeleteCourse(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
