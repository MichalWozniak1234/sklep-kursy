using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.ScheduleWeekTypes;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class ScheduleWeekTypesController : IntranetBaseController
{
    private readonly IScheduleWeekTypeService _scheduleWeekTypeService;

    public ScheduleWeekTypesController(IScheduleWeekTypeService scheduleWeekTypeService)
    {
        _scheduleWeekTypeService = scheduleWeekTypeService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _scheduleWeekTypeService.GetAllScheduleWeekTypes();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _scheduleWeekTypeService.GetScheduleWeekType(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateScheduleWeekTypeRequest request)
    {
        try
        {
            var weekType = await _scheduleWeekTypeService.CreateScheduleWeekType(request);
            return CreatedAtAction(nameof(GetById), new { id = weekType.Id }, weekType);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateScheduleWeekTypeRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var weekType = await _scheduleWeekTypeService.UpdateScheduleWeekType(request);
            if (weekType is null)
            {
                return NotFound();
            }

            return Ok(weekType);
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
            await _scheduleWeekTypeService.DeleteScheduleWeekType(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
