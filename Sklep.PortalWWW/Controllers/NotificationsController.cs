using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
public class NotificationsController : PortalBaseController
{
    private readonly IPortalNotificationService _portalNotificationService;

    public NotificationsController(IPortalNotificationService portalNotificationService)
    {
        _portalNotificationService = portalNotificationService;
    }

    [HttpGet]
    public async Task<IActionResult> GetMyNotifications(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] int? take = null)
    {
        var userId = ResolveUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        // take zachowane dla dashboardu/mobile (pierwsza strona).
        var resolvedPageSize = take is > 0 ? take.Value : pageSize;
        var notifications = await _portalNotificationService.GetForUserAsync(
            userId,
            take is > 0 ? 1 : page,
            resolvedPageSize);
        return Ok(notifications);
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var userId = ResolveUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        var count = await _portalNotificationService.GetUnreadCountAsync(userId);
        return Ok(new { count });
    }

    [HttpPost("{id:int}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        var userId = ResolveUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        var updated = await _portalNotificationService.MarkAsReadAsync(userId, id);
        return updated ? NoContent() : NotFound();
    }

    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllAsRead()
    {
        var userId = ResolveUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        await _portalNotificationService.MarkAllAsReadAsync(userId);
        return NoContent();
    }

    private string? ResolveUserId()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return string.IsNullOrWhiteSpace(userId) ? null : userId;
    }
}
