using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Sklep.PortalWWW.Controllers;

public class PaymentsController : PortalBaseController
{
    [AllowAnonymous]
    [HttpPost("webhook/{provider}")]
    public IActionResult ReceiveWebhook(string provider, [FromBody] JsonElement payload)
    {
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
