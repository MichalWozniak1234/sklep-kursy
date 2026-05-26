using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Orders;

namespace Sklep.PortalWWW.Controllers;

public class OrdersController : PortalBaseController
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] PublicCheckoutRequest request)
    {
        if (request.CourseIds.Count == 0)
        {
            return BadRequest(new { message = "Dodaj przynajmniej jeden kurs do koszyka." });
        }

        if (request.CourseIds.Any(courseId => courseId <= 0))
        {
            return BadRequest(new { message = "Koszyk zawiera nieprawidłowy identyfikator kursu." });
        }

        if (request.CourseIds.Distinct().Count() != request.CourseIds.Count)
        {
            return BadRequest(new { message = "Ten sam kurs może wystąpić w koszyku tylko raz." });
        }

        var createOrderRequest = new CreateOrderRequest
        {
            BuyerProfileId = request.BuyerProfileId,
            Status = (int)OrderStatus.PendingPayment,
            Currency = "PLN",
            DiscountAmount = 0m,
            OrderedAt = DateTime.UtcNow,
            Items = request.CourseIds
                .Select(courseId => new OrderItemRequest
                {
                    CourseId = courseId,
                    Quantity = 1
                })
                .ToList()
        };

        try
        {
            var order = await _orderService.CreateOrderAsync(createOrderRequest);
            return Created($"/api/orders/{order.Id}", order);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
