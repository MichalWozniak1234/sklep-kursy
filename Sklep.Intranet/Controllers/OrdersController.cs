using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Orders;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class OrdersController : IntranetBaseController
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpGet]
    public async Task<IActionResult> GetOrderList()
    {
        var orders = await _orderService.GetOrderListAsync();
        return Ok(orders);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetOrderFormById(int id)
    {
        var order = await _orderService.GetOrderFormByIdAsync(id);

        if (order is null)
        {
            return NotFound();
        }

        return Ok(order);
    }

    [HttpGet("course-picker-items")]
    public async Task<IActionResult> GetCoursePickerItems(
        [FromQuery] int buyerProfileId,
        [FromQuery] int? excludedOrderId)
    {
        if (buyerProfileId <= 0)
        {
            return BadRequest();
        }

        try
        {
            var courses = await _orderService.GetCoursePickerItemsForOrder(buyerProfileId, excludedOrderId);
            return Ok(courses);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateOrderRequest request)
    {
        try
        {
            var order = await _orderService.CreateOrderAsync(request);
            return CreatedAtAction(nameof(GetOrderFormById), new { id = order.Id }, order);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateOrderRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        if (request.ForceEdit && !User.IsInRole(RoleNames.Admin))
        {
            return Forbid();
        }

        try
        {
            var order = await _orderService.UpdateOrderAsync(request);

            if (order is null)
            {
                return NotFound();
            }

            return Ok(order);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateOrderStatusRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var order = await _orderService.UpdateOrderStatusAsync(request);

            if (order is null)
            {
                return NotFound();
            }

            return Ok(order);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _orderService.DeleteOrderAsync(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
