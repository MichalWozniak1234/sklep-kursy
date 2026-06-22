using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Sklep.Models.Options;

namespace Sklep.PortalWWW.Controllers;

public class PaymentsController : PortalBaseController
{
    private readonly PortalSecurityOptions _securityOptions;
    private readonly IWebHostEnvironment _environment;

    public PaymentsController(
        IOptions<PortalSecurityOptions> securityOptions,
        IWebHostEnvironment environment)
    {
        _securityOptions = securityOptions.Value;
        _environment = environment;
    }

    [AllowAnonymous]
    [HttpPost("webhook/{provider}")]
    public IActionResult ReceiveWebhook(string provider, [FromBody] JsonElement payload)
    {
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
}
