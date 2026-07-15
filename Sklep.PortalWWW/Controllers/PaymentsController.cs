using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;
using Sklep.Models.Requests.Orders;
using Stripe;
using Stripe.Checkout;

namespace Sklep.PortalWWW.Controllers;

public class PaymentsController : PortalBaseController
{
    private readonly PortalSecurityOptions _securityOptions;
    private readonly IWebHostEnvironment _environment;
    private readonly IOrderService _orderService;
    private readonly ILogger<PaymentsController> _logger;

    public PaymentsController(
        IOptions<PortalSecurityOptions> securityOptions,
        IWebHostEnvironment environment,
        IOrderService orderService,
        ILogger<PaymentsController> logger)
    {
        _securityOptions = securityOptions.Value;
        _environment = environment;
        _orderService = orderService;
        _logger = logger;
    }

    [AllowAnonymous]
    [HttpPost("webhook/{provider}")]
    public async Task<IActionResult> ReceiveWebhook(string provider)
    {
        if (string.Equals(provider, "stripe", StringComparison.OrdinalIgnoreCase))
        {
            return await ReceiveStripeWebhookAsync();
        }

        var payload = await ReadJsonPayloadAsync();

        if (!_environment.IsDevelopment())
        {
            var configuredSecret = _securityOptions.PaymentWebhookSecret;
            if (string.IsNullOrWhiteSpace(configuredSecret))
            {
                return StatusCode(
                    StatusCodes.Status503ServiceUnavailable,
                    new { message = "Webhook płatności nie jest skonfigurowany." });
            }

            if (!Request.Headers.TryGetValue("X-Webhook-Secret", out var providedSecret) ||
                !string.Equals(providedSecret.ToString(), configuredSecret, StringComparison.Ordinal))
            {
                return Unauthorized(new { message = "Nieprawidłowy sekret webhooka." });
            }
        }

        return Accepted(new
        {
            provider,
            received = true,
            eventType = payload.ValueKind == JsonValueKind.Object &&
                        payload.TryGetProperty("type", out var eventType)
                ? eventType.GetString()
                : null
        });
    }

    private async Task<IActionResult> ReceiveStripeWebhookAsync()
    {
        var payload = await ReadRawBodyAsync();
        Event? stripeEvent = null;
        try
        {
            if (string.IsNullOrWhiteSpace(_securityOptions.PaymentWebhookSecret))
            {
                throw new InvalidOperationException("Stripe webhook secret is not configured.");
            }

            if (!Request.Headers.TryGetValue("Stripe-Signature", out var signatureValues) ||
                string.IsNullOrWhiteSpace(signatureValues.ToString()))
            {
                throw new InvalidOperationException("Stripe signature header is missing.");
            }

            stripeEvent = EventUtility.ConstructEvent(
                payload,
                signatureValues.ToString(),
                _securityOptions.PaymentWebhookSecret);
        }
        catch (Exception exception) when (_environment.IsDevelopment())
        {
            _logger.LogWarning(exception, "Stripe webhook verification failed in development; falling back to raw JSON.");
        }

        if (stripeEvent is null)
        {
            using var document = JsonDocument.Parse(payload);
            var root = document.RootElement;

            var eventType = root.TryGetProperty("type", out var typeElement)
                ? typeElement.GetString()
                : null;

            if (!string.Equals(eventType, "checkout.session.completed", StringComparison.Ordinal))
            {
                return Accepted(new
                {
                    provider = "stripe",
                    received = true,
                    eventType
                });
            }

            var rawOrderNumber = GetOrderNumberFromRawStripePayload(root);
            if (string.IsNullOrWhiteSpace(rawOrderNumber))
            {
                return BadRequest(new { message = "Webhook Stripe nie zawiera orderNumber." });
            }

            return await MarkStripeOrderPaidAsync(rawOrderNumber, eventType ?? "checkout.session.completed");
        }

        if (!string.Equals(stripeEvent.Type, "checkout.session.completed", StringComparison.Ordinal))
        {
            return Accepted(new
            {
                provider = "stripe",
                received = true,
                eventType = stripeEvent.Type
            });
        }

        if (stripeEvent.Data.Object is not Session session)
        {
            return BadRequest(new { message = "Webhook Stripe nie zawiera sesji checkout." });
        }

        if (!session.Metadata.TryGetValue("orderNumber", out var orderNumber) ||
            string.IsNullOrWhiteSpace(orderNumber))
        {
            return BadRequest(new { message = "Webhook Stripe nie zawiera orderNumber." });
        }

        return await MarkStripeOrderPaidAsync(orderNumber, stripeEvent.Type);
    }

    private async Task<IActionResult> MarkStripeOrderPaidAsync(string orderNumber, string eventType)
    {
        var order = await _orderService.GetOrderFormByOrderNumberAsync(orderNumber);
        if (order is null)
        {
            return NotFound(new { message = "Nie znaleziono zamowienia dla webhooka Stripe." });
        }

        if (order.Status is (int)OrderStatus.Paid or (int)OrderStatus.Completed)
        {
            await _orderService.MarkLatestPaymentAsSucceededAsync(order.Id, DateTime.UtcNow);

            return Accepted(new
            {
                provider = "stripe",
                received = true,
                orderNumber,
                alreadyProcessed = true
            });
        }

        await _orderService.UpdateOrderStatusAsync(new UpdateOrderStatusRequest
        {
            Id = order.Id,
            Status = (int)OrderStatus.Paid,
            PaidAt = DateTime.UtcNow
        });

        return Accepted(new
        {
            provider = "stripe",
            received = true,
            orderNumber,
            orderId = order.Id,
            eventType
        });
    }

    private static string? GetOrderNumberFromRawStripePayload(JsonElement root)
    {
        if (!root.TryGetProperty("data", out var dataElement) ||
            dataElement.ValueKind != JsonValueKind.Object ||
            !dataElement.TryGetProperty("object", out var objectElement) ||
            objectElement.ValueKind != JsonValueKind.Object ||
            !objectElement.TryGetProperty("metadata", out var metadataElement) ||
            metadataElement.ValueKind != JsonValueKind.Object ||
            !metadataElement.TryGetProperty("orderNumber", out var orderNumberElement))
        {
            return null;
        }

        return orderNumberElement.GetString();
    }

    private async Task<JsonElement> ReadJsonPayloadAsync()
    {
        var rawBody = await ReadRawBodyAsync();
        return JsonDocument.Parse(rawBody).RootElement.Clone();
    }

    private static async Task<string> ReadRawBodyAsync(HttpRequest request)
    {
        request.EnableBuffering();

        using var reader = new StreamReader(request.Body, leaveOpen: true);
        var payload = await reader.ReadToEndAsync();
        request.Body.Position = 0;
        return payload;
    }

    private Task<string> ReadRawBodyAsync()
    {
        return ReadRawBodyAsync(Request);
    }
}
