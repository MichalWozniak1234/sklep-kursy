using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.CourseDeliveryForms;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class CourseDeliveryFormsController : IntranetBaseController
{
    private readonly ICourseDeliveryFormService _courseDeliveryFormService;

    public CourseDeliveryFormsController(ICourseDeliveryFormService courseDeliveryFormService)
    {
        _courseDeliveryFormService = courseDeliveryFormService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _courseDeliveryFormService.GetAllCourseDeliveryForms();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _courseDeliveryFormService.GetCourseDeliveryForm(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCourseDeliveryFormRequest request)
    {
        try
        {
            var courseDeliveryForm = await _courseDeliveryFormService.CreateCourseDeliveryForm(request);
            return CreatedAtAction(nameof(GetById), new { id = courseDeliveryForm.Id }, courseDeliveryForm);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseDeliveryFormRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var courseDeliveryForm = await _courseDeliveryFormService.UpdateCourseDeliveryForm(request);

            if (courseDeliveryForm is null)
            {
                return NotFound();
            }

            return Ok(courseDeliveryForm);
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
            await _courseDeliveryFormService.DeleteCourseDeliveryForm(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
