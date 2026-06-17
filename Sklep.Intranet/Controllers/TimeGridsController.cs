using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.TimeGrids;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class TimeGridsController : IntranetBaseController
{
    private readonly ITimeGridService _timeGridService;

    public TimeGridsController(ITimeGridService timeGridService)
    {
        _timeGridService = timeGridService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? semesterId)
    {
        var items = await _timeGridService.GetAllTimeGrids(semesterId);
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _timeGridService.GetTimeGrid(id);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpGet("{timeGridId:int}/ranges")]
    public async Task<IActionResult> GetRanges(int timeGridId, [FromQuery] int? semesterId)
    {
        var items = await _timeGridService.GetTimeGridRanges(timeGridId, semesterId);
        return Ok(items);
    }

    [HttpGet("ranges/{id:int}")]
    public async Task<IActionResult> GetRangeById(int id)
    {
        var item = await _timeGridService.GetTimeGridRange(id);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpGet("{timeGridId:int}/semesters/{semesterId:int}/calendar")]
    public async Task<IActionResult> GetCalendar(int timeGridId, int semesterId)
    {
        try
        {
            var item = await _timeGridService.GetTimeGridCalendar(timeGridId, semesterId);
            return item is null ? NotFound() : Ok(item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTimeGridRequest request)
    {
        try
        {
            var item = await _timeGridService.CreateTimeGrid(request);
            return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateTimeGridRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var item = await _timeGridService.UpdateTimeGrid(request);
            return item is null ? NotFound() : Ok(item);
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
            await _timeGridService.DeleteTimeGrid(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{timeGridId:int}/ranges")]
    public async Task<IActionResult> CreateRange(int timeGridId, [FromBody] CreateTimeGridSemesterRangeRequest request)
    {
        if (timeGridId != request.TimeGridId)
        {
            return BadRequest();
        }

        try
        {
            var item = await _timeGridService.CreateTimeGridRange(request);
            return CreatedAtAction(nameof(GetRangeById), new { id = item.Id }, item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{timeGridId:int}/ranges/{id:int}")]
    public async Task<IActionResult> UpdateRange(int timeGridId, int id, [FromBody] UpdateTimeGridSemesterRangeRequest request)
    {
        if (id != request.Id || timeGridId != request.TimeGridId)
        {
            return BadRequest();
        }

        try
        {
            var item = await _timeGridService.UpdateTimeGridRange(request);
            return item is null ? NotFound() : Ok(item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("ranges/{id:int}")]
    public async Task<IActionResult> DeleteRange(int id)
    {
        try
        {
            await _timeGridService.DeleteTimeGridRange(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
