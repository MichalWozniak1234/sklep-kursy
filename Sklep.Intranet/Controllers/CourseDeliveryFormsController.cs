using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.CourseDeliveryForms;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CourseDeliveryFormsController : ControllerBase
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

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCourseDeliveryFormRequest request)
    {
        await _courseDeliveryFormService.CreateCourseDeliveryForm(request);
        return Ok();
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseDeliveryFormRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        await _courseDeliveryFormService.UpdateCourseDeliveryForm(request);
        return Ok();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _courseDeliveryFormService.DeleteCourseDeliveryForm(id);
        return Ok();
    }
}
