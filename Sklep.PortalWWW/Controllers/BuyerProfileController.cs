using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Buyers;

namespace Sklep.PortalWWW.Controllers;

[Route("api/buyer-profile")]
[Authorize]
public class BuyerProfileController : ControllerBase
{
    private readonly IBuyerService _buyerService;

    public BuyerProfileController(IBuyerService buyerService)
    {
        _buyerService = buyerService;
    }

    [HttpPost("me")]
    public async Task<IActionResult> CreateMyProfile([FromBody] CreateMyBuyerProfileRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var buyer = await _buyerService.CreateMyBuyerProfileAsync(userId, request);
            return Created($"/api/buyer-profile/me", buyer);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
