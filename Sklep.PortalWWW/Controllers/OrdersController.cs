using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;
using Sklep.Models.Requests.Orders;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
public class OrdersController : PortalBaseController
{
    private readonly IOrderService _orderService;
    private readonly IBuyerService _buyerService;
    private readonly PortalCheckoutOptions _checkoutOptions;

    public OrdersController(
        IOrderService orderService,
        IBuyerService buyerService,
        IOptions<PortalCheckoutOptions> checkoutOptions)
    {
        _orderService = orderService;
        _buyerService = buyerService;
        _checkoutOptions = checkoutOptions.Value;
    }

    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout([FromBody] PublicCheckoutRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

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

        try
        {
            var buyerProfileId = await _buyerService.ResolveBuyerProfileIdForCheckoutAsync(userId);
            var markAsPaid = _checkoutOptions.MarkOrderAsPaidOnCheckout;
            var now = DateTime.UtcNow;

            var createOrderRequest = new CreateOrderRequest
            {
                BuyerProfileId = buyerProfileId,
                Status = markAsPaid ? (int)OrderStatus.Paid : (int)OrderStatus.PendingPayment,
                Currency = "PLN",
                DiscountAmount = 0m,
                OrderedAt = now,
                PaidAt = markAsPaid ? now : null,
                Items = request.CourseIds
                    .Select(courseId => new OrderItemRequest
                    {
                        CourseId = courseId,
                        Quantity = 1
                    })
                    .ToList()
            };

            var order = await _orderService.CreateOrderAsync(createOrderRequest);
            return Created($"/api/orders/{order.Id}", order);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
