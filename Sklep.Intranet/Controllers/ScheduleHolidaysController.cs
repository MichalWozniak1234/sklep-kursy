using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.ScheduleHolidays;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class ScheduleHolidaysController : IntranetBaseController
{
    private readonly IScheduleHolidayService _scheduleHolidayService;

    public ScheduleHolidaysController(IScheduleHolidayService scheduleHolidayService)
    {
        _scheduleHolidayService = scheduleHolidayService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _scheduleHolidayService.GetAllScheduleHolidays();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _scheduleHolidayService.GetScheduleHoliday(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateScheduleHolidayRequest request)
    {
        try
        {
            var holiday = await _scheduleHolidayService.CreateScheduleHoliday(request);
            return CreatedAtAction(nameof(GetById), new { id = holiday.Id }, holiday);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateScheduleHolidayRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var holiday = await _scheduleHolidayService.UpdateScheduleHoliday(request);
            if (holiday is null)
            {
                return NotFound();
            }

            return Ok(holiday);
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
            await _scheduleHolidayService.DeleteScheduleHoliday(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
