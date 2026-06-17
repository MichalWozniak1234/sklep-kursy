using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.DeliveryModes;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class DeliveryModesController : IntranetBaseController
{
    private readonly IDeliveryModeService _deliveryModeService;

    public DeliveryModesController(IDeliveryModeService deliveryModeService)
    {
        _deliveryModeService = deliveryModeService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _deliveryModeService.GetAllDeliveryModes();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _deliveryModeService.GetDeliveryMode(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateDeliveryModeRequest request)
    {
        try
        {
            var deliveryMode = await _deliveryModeService.CreateDeliveryMode(request);
            return CreatedAtAction(nameof(GetById), new { id = deliveryMode.Id }, deliveryMode);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateDeliveryModeRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var deliveryMode = await _deliveryModeService.UpdateDeliveryMode(request);
            if (deliveryMode is null)
            {
                return NotFound();
            }
            return Ok(deliveryMode);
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
            await _deliveryModeService.DeleteDeliveryMode(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
