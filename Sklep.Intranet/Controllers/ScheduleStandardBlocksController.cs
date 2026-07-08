using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class ScheduleStandardBlocksController : IntranetBaseController
{
    private readonly IScheduleStandardBlockService _scheduleStandardBlockService;

    public ScheduleStandardBlocksController(IScheduleStandardBlockService scheduleStandardBlockService)
    {
        _scheduleStandardBlockService = scheduleStandardBlockService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _scheduleStandardBlockService.GetAllAsync();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _scheduleStandardBlockService.GetByIdAsync(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateScheduleStandardBlockRequest request)
    {
        try
        {
            var block = await _scheduleStandardBlockService.CreateAsync(request);
            return CreatedAtAction(nameof(GetById), new { id = block.Id }, block);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateScheduleStandardBlockRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var block = await _scheduleStandardBlockService.UpdateAsync(request);
            if (block is null)
            {
                return NotFound();
            }

            return Ok(block);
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
            await _scheduleStandardBlockService.DeleteAsync(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
