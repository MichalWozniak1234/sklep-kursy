using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = RoleNames.Backoffice)]
public class OrderItemsController : ControllerBase
{
    private readonly IOrderItemService _orderItemService;

    public OrderItemsController(IOrderItemService orderItemService)
    {
        _orderItemService = orderItemService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _orderItemService.GetAllOrderItems();
        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _orderItemService.GetOrderItem(id);
        if (item is null)
        {
            return NotFound();
        }

        return Ok(item);
    }
}
