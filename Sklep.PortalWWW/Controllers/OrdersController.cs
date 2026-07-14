using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Orders;
using Sklep.Models.Options;
using Sklep.Models.Requests.Orders;
using Sklep.PortalWWW.Services;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
public class OrdersController : PortalBaseController
{
    private readonly IOrderService _orderService;
    private readonly IBuyerService _buyerService;
    private readonly StripeCheckoutService _stripeCheckoutService;
    private readonly PortalCheckoutOptions _checkoutOptions;

    public OrdersController(
        IOrderService orderService,
        IBuyerService buyerService,
        StripeCheckoutService stripeCheckoutService,
        IOptions<PortalCheckoutOptions> checkoutOptions)
    {
        _orderService = orderService;
        _buyerService = buyerService;
        _stripeCheckoutService = stripeCheckoutService;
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
            var paymentStatus = markAsPaid ? PaymentStatus.Succeeded : PaymentStatus.Pending;
            var now = DateTime.UtcNow;

            var createOrderRequest = new CreateOrderRequest
            {
                BuyerProfileId = buyerProfileId,
                Status = markAsPaid ? (int)OrderStatus.Paid : (int)OrderStatus.PendingPayment,
                Currency = "PLN",
                DiscountAmount = 0m,
                OrderedAt = now,
                PaidAt = markAsPaid ? now : null,
                InitialPaymentProvider = _checkoutOptions.PaymentProvider,
                InitialPaymentStatus = (int)paymentStatus,
                Items = request.CourseIds
                    .Select(courseId => new OrderItemRequest
                    {
                        CourseId = courseId,
                        Quantity = 1
                    })
                    .ToList()
            };

            var order = await _orderService.CreateOrderAsync(createOrderRequest);
            var checkoutOrder = MapCheckoutOrder(order);

            if (ShouldUseStripeCheckout())
            {
                var stripeCheckout = await _stripeCheckoutService.CreateCheckoutSessionAsync(order);
                await _orderService.UpdateLatestPaymentIdentifiersAsync(
                    order.Id,
                    stripeCheckout.SessionId,
                    stripeCheckout.SessionId);

                checkoutOrder.PaymentProvider = "stripe";
                checkoutOrder.PaymentSessionId = stripeCheckout.SessionId;
                checkoutOrder.PaymentRedirectUrl = stripeCheckout.SessionUrl;
            }

            return Created($"/api/orders/{order.Id}", checkoutOrder);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    private CheckoutOrderDto MapCheckoutOrder(OrderFormDto order)
    {
        return new CheckoutOrderDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            Status = order.Status,
            StatusLabel = order.StatusLabel,
            TotalAmount = order.TotalAmount,
            Currency = order.Currency,
            PaymentProvider = order.PaymentProvider,
            PaymentSessionId = order.PaymentSessionId,
            PaymentRedirectUrl = string.IsNullOrWhiteSpace(_checkoutOptions.PaymentRedirectUrl)
                ? null
                : BuildPaymentUrl(_checkoutOptions.PaymentRedirectUrl, order),
            PaymentStatus = order.PaymentStatus,
            PaymentStatusLabel = order.PaymentStatusLabel,
            PaymentReturnUrl = BuildPaymentUrl(_checkoutOptions.PaymentReturnUrl, order),
            PaymentWebhookPath = _checkoutOptions.PaymentWebhookPath.Replace(
                "{provider}",
                Uri.EscapeDataString(order.PaymentProvider))
        };
    }

    private bool ShouldUseStripeCheckout()
    {
        return string.Equals(_checkoutOptions.PaymentProvider, "stripe", StringComparison.OrdinalIgnoreCase) &&
               !_checkoutOptions.MarkOrderAsPaidOnCheckout;
    }

    private static string BuildPaymentUrl(string baseUrl, OrderFormDto order)
    {
        if (string.IsNullOrWhiteSpace(baseUrl))
        {
            return string.Empty;
        }

        var separator = baseUrl.Contains('?') ? "&" : "?";
        return $"{baseUrl}{separator}orderNumber={Uri.EscapeDataString(order.OrderNumber)}";
    }
}
