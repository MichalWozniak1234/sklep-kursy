using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;

namespace Sklep.PortalWWW.Controllers;

[AllowAnonymous]
public class CoursesController : PortalBaseController
{
    private readonly Lazy<ICourseService> _courseService;

    public CoursesController(IServiceProvider serviceProvider)
    {
        _courseService = serviceProvider.GetRequiredService<Lazy<ICourseService>>();
    }

    [HttpGet("public")]
    public async Task<IActionResult> GetPublicList(
        [FromQuery] int? categoryId,
        [FromQuery] bool? promoted,
        [FromQuery] string? search)
    {
        var courses = await _courseService.Value.GetPublicCourseListAsync(categoryId, promoted, search);
        return Ok(courses);
    }

    [HttpGet("public/{id:int}")]
    public async Task<IActionResult> GetPublicById(int id)
    {
        var course = await _courseService.Value.GetPublicCourseByIdAsync(id);
        if (course is null)
        {
            return NotFound();
        }

        return Ok(course);
    }

    [HttpGet("public/{id:int}/schedule")]
    public async Task<IActionResult> GetPublicScheduleById(int id)
    {
        var course = await _courseService.Value.GetPublicCourseByIdAsync(id);
        if (course is null)
        {
            return NotFound();
        }

        var schedule = await _courseService.Value.GetPublicCourseScheduleByIdAsync(id);
        return Ok(schedule);
    }
}
