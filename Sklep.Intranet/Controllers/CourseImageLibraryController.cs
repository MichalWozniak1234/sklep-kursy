using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.CourseImages;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.Admin)]
public class CourseImageLibraryController : IntranetBaseController
{
    private readonly ICourseImageLibraryService _courseImageLibraryService;

    public CourseImageLibraryController(ICourseImageLibraryService courseImageLibraryService)
    {
        _courseImageLibraryService = courseImageLibraryService;
    }

    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] CourseImageLibraryListQuery query)
    {
        var images = await _courseImageLibraryService.GetListAsync(query);
        return Ok(images);
    }

    [HttpPost]
    [RequestSizeLimit(5_242_880)]
    public async Task<IActionResult> Upload([FromForm] int categoryId, [FromForm] IFormFile? file)
    {
        if (file is null || file.Length == 0)
        {
            return BadRequest(new { message = "Plik jest wymagany." });
        }

        try
        {
            await using var stream = file.OpenReadStream();
            var image = await _courseImageLibraryService.UploadAsync(
                categoryId,
                stream,
                file.ContentType,
                file.FileName);

            return Ok(image);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _courseImageLibraryService.DeleteAsync(id);
        if (!deleted)
        {
            return NotFound();
        }

        return Ok();
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseImageLibraryItemRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var image = await _courseImageLibraryService.UpdateAsync(
                request.Id,
                request.CategoryId,
                request.IsActive);

            if (image is null)
            {
                return NotFound();
            }

            return Ok(image);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }
}
