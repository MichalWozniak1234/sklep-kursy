using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Workers;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class WorkersController : IntranetBaseController
{
    private readonly IWorkerService _workerService;

    public WorkersController(IWorkerService workerService)
    {
        _workerService = workerService;
    }

    [HttpGet]
    public async Task<IActionResult> GetWorkerList([FromQuery] WorkerListQuery query)
    {
        var workers = await _workerService.GetWorkerList(query);
        return Ok(workers);
    }

    [HttpGet("picker")]
    public async Task<IActionResult> GetWorkerPickerItems([FromQuery] WorkerPickerListQuery query)
    {
        var workers = await _workerService.GetWorkerPickerItems(query);
        return Ok(workers);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetWorkerForm(int id)
    {
        var worker = await _workerService.GetWorkerForm(id);
        return worker is null ? NotFound() : Ok(worker);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateWorkerRequest request)
    {
        try
        {
            var worker = await _workerService.CreateWorker(request);
            return CreatedAtAction(nameof(GetWorkerForm), new { id = worker.Id }, worker);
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
    public async Task<IActionResult> Update(int id, [FromBody] UpdateWorkerRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var worker = await _workerService.UpdateWorker(request);
            return worker is null ? NotFound() : Ok(worker);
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
    [HttpPost("{id:int}/create-portal-account")]
    public async Task<IActionResult> CreatePortalAccount(int id)
    {
        try
        {
            var result = await _workerService.CreatePortalAccount(id);
            return Ok(result);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.WorkerFunctionsAccessRoles)]
    [HttpPut("{id:int}/portal-functions")]
    public async Task<IActionResult> UpdatePortalFunctions(
        int id,
        [FromBody] UpdateWorkerPortalFunctionsRequest request)
    {
        try
        {
            var worker = await _workerService.UpdateWorkerPortalFunctions(id, request);
            return worker is null ? NotFound() : Ok(worker);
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
            await _workerService.DeleteWorker(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
