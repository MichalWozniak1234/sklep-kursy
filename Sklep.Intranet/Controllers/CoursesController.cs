using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Course;
using Sklep.Models.Requests.CourseImages;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class CoursesController : IntranetBaseController
{
    private readonly Lazy<ICourseService> _courseService;

    public CoursesController(IServiceProvider serviceProvider)
    {
        _courseService = serviceProvider.GetRequiredService<Lazy<ICourseService>>();
    }

    [HttpGet]
    public async Task<IActionResult> GetCourseList([FromQuery] CourseListQuery query)
    {
        var courses = await _courseService.Value.GetCourseListAsync(query);
        return Ok(courses);
    }

    [HttpGet("lookup")]
    public async Task<IActionResult> GetCourseLookupList()
    {
        var courses = await _courseService.Value.GetCourseLookupListAsync();
        return Ok(courses);
    }

    [HttpGet("picker")]
    public async Task<IActionResult> GetCoursePickerItems()
    {
        var courses = await _courseService.Value.GetCoursePickerItemsAsync();
        return Ok(courses);
    }

    [HttpGet("check-code")]
    public async Task<IActionResult> CheckCodeUnique([FromQuery] string code, [FromQuery] int? excludeId)
    {
        var isUnique = await _courseService.Value.IsCodeUniqueAsync(code, excludeId);
        return Ok(new { isUnique });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetCourseFormById(int id)
    {
        var course = await _courseService.Value.GetCourseFormByIdAsync(id);

        if (course is null)
        {
            return NotFound();
        }

        return Ok(course);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("sync-statuses")]
    public async Task<IActionResult> SyncStatuses()
    {
        var result = await _courseService.Value.SyncStatusesBySemesterAsync();
        return Ok(result);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> CreateCourse([FromBody] CreateCourseRequest request)
    {
        try
        {
            var course = await _courseService.Value.CreateCourseAsync(request);
            return CreatedAtAction(nameof(GetCourseFormById), new { id = course.Id }, course);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateCourse(int id, [FromBody] UpdateCourseRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var course = await _courseService.Value.UpdateCourseAsync(request);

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
    public async Task<IActionResult> DeleteCourse(int id)
    {
        try
        {
            await _courseService.Value.DeleteCourseAsync(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/image")]
    [RequestSizeLimit(5_242_880)]
    public async Task<IActionResult> UploadImage(int id, IFormFile file)
    {
        if (file.Length == 0)
        {
            return BadRequest(new { message = "Plik jest wymagany." });
        }

        try
        {
            await using var stream = file.OpenReadStream();
            var course = await _courseService.Value.UploadCourseImageAsync(
                id,
                stream,
                file.ContentType,
                file.FileName);

            if (course is null)
            {
                return NotFound();
            }

            return Ok(course);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}/image")]
    public async Task<IActionResult> DeleteImage(int id)
    {
        var course = await _courseService.Value.DeleteCourseImageAsync(id);

        if (course is null)
        {
            return NotFound();
        }

        return Ok(course);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/image-library")]
    public async Task<IActionResult> SelectImageFromLibrary(int id, [FromBody] SelectCourseImageRequest request)
    {
        try
        {
            var course = await _courseService.Value.SelectCourseImageFromLibraryAsync(id, request.ImageId);

            if (course is null)
            {
                return NotFound();
            }

            return Ok(course);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/random-image")]
    public async Task<IActionResult> RandomizeImage(int id)
    {
        try
        {
            var course = await _courseService.Value.RandomizeCourseImageFromSubjectCategoryAsync(id);

            if (course is null)
            {
                return NotFound();
            }

            return Ok(course);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/ai-image")]
    public async Task<IActionResult> GenerateAiImage(int id)
    {
        try
        {
            var course = await _courseService.Value.GenerateCourseAiImageAsync(id);

            if (course is null)
            {
                return NotFound();
            }

            return Ok(course);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }
}
