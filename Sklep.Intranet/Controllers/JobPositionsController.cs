using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.JobPositions;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class JobPositionsController : IntranetBaseController
{
    private readonly IJobPositionService _jobPositionService;

    public JobPositionsController(IJobPositionService jobPositionService)
    {
        _jobPositionService = jobPositionService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _jobPositionService.GetAllJobPositions();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _jobPositionService.GetJobPosition(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateJobPositionRequest request)
    {
        try
        {
            var jobPosition = await _jobPositionService.CreateJobPosition(request);
            return CreatedAtAction(nameof(GetById), new { id = jobPosition.Id }, jobPosition);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateJobPositionRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var jobPosition = await _jobPositionService.UpdateJobPosition(request);
            return jobPosition is null ? NotFound() : Ok(jobPosition);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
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
            await _jobPositionService.DeleteJobPosition(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
