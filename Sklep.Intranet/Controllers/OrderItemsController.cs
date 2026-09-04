using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.OrderItems;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class OrderItemsController : IntranetBaseController
{
    private readonly IOrderItemService _orderItemService;

    public OrderItemsController(IOrderItemService orderItemService)
    {
        _orderItemService = orderItemService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] OrderItemListQuery query)
    {
        var items = await _orderItemService.GetAllOrderItems(query);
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
