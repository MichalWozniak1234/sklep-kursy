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
    private readonly IInvoiceService _invoiceService;
    private readonly StripeCheckoutService _stripeCheckoutService;
    private readonly PortalCheckoutOptions _checkoutOptions;

    public OrdersController(
        IOrderService orderService,
        IBuyerService buyerService,
        IInvoiceService invoiceService,
        StripeCheckoutService stripeCheckoutService,
        IOptions<PortalCheckoutOptions> checkoutOptions)
    {
        _orderService = orderService;
        _buyerService = buyerService;
        _invoiceService = invoiceService;
        _stripeCheckoutService = stripeCheckoutService;
        _checkoutOptions = checkoutOptions.Value;
    }

    [HttpGet("{orderNumber}")]
    public async Task<IActionResult> GetMyOrder(string orderNumber)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var order = await _orderService.GetOrderFormByOrderNumberAsync(orderNumber);
        if (order is null || !string.Equals(order.UserId, userId, StringComparison.Ordinal))
        {
            return NotFound();
        }

        var invoice = await _invoiceService.GetSummaryByOrderIdAsync(order.Id);
        return Ok(new MyOrderConfirmationDto
        {
            Id = order.Id,
            OrderNumber = order.OrderNumber,
            Status = order.Status,
            StatusLabel = order.StatusLabel,
            TotalAmount = order.TotalAmount,
            Currency = order.Currency,
            InvoiceNumber = invoice?.InvoiceNumber ?? string.Empty,
            CanDownloadInvoice = invoice is not null,
            Items = order.Items.Select(item => new MyOrderConfirmationItemDto
            {
                CourseTitle = item.CourseTitle,
                CourseCode = item.CourseCode,
                Quantity = item.Quantity,
                LineTotal = item.LineTotal
            }).ToList()
        });
    }

    [HttpGet("{orderNumber}/invoice")]
    public async Task<IActionResult> DownloadMyInvoice(string orderNumber)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var file = await _invoiceService.GetPdfByOrderNumberAsync(orderNumber, userId);
        if (file is null)
        {
            return NotFound();
        }

        return File(file.Content, file.ContentType, file.FileName);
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
            var checkoutOrder = MapCheckoutOrder(order, request.PaymentReturnUrl);

            if (ShouldUseStripeCheckout())
            {
                var successUrl = ResolveMobileReturnUrl(request.PaymentReturnUrl, order, "success");
                var cancelUrl = ResolveMobileReturnUrl(request.PaymentReturnUrl, order, "cancelled");
                var stripeCheckout = await _stripeCheckoutService.CreateCheckoutSessionAsync(order, successUrl, cancelUrl);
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

    private CheckoutOrderDto MapCheckoutOrder(OrderFormDto order, string? clientReturnUrl)
    {
        var paymentReturnUrl = ResolveMobileReturnUrl(clientReturnUrl, order, "success")
            ?? BuildPaymentUrl(_checkoutOptions.PaymentReturnUrl, order);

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
            PaymentReturnUrl = paymentReturnUrl,
            PaymentWebhookPath = _checkoutOptions.PaymentWebhookPath.Replace(
                "{provider}",
                Uri.EscapeDataString(order.PaymentProvider))
        };
    }

    private static string? ResolveMobileReturnUrl(string? clientReturnUrl, OrderFormDto order, string status)
    {
        if (!IsAllowedMobileReturnUrl(clientReturnUrl))
        {
            return null;
        }

        return AppendQuery(
            clientReturnUrl!,
            ("orderNumber", order.OrderNumber),
            ("status", status)) + "&session_id={CHECKOUT_SESSION_ID}";
    }

    private static bool IsAllowedMobileReturnUrl(string? value)
    {
        if (string.IsNullOrWhiteSpace(value) || !Uri.TryCreate(value, UriKind.Absolute, out var uri))
        {
            return false;
        }

        return uri.Scheme.Equals("sklepkursy", StringComparison.OrdinalIgnoreCase)
            || uri.Scheme.Equals("exp", StringComparison.OrdinalIgnoreCase)
            || uri.Scheme.Equals("exps", StringComparison.OrdinalIgnoreCase);
    }

    private static string AppendQuery(string baseUrl, params (string Key, string Value)[] pairs)
    {
        var separator = baseUrl.Contains('?') ? "&" : "?";
        var query = string.Join(
            "&",
            pairs.Select(pair => $"{Uri.EscapeDataString(pair.Key)}={Uri.EscapeDataString(pair.Value)}"));
        return $"{baseUrl}{separator}{query}";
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
