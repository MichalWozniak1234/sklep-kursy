using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.PortalContent;
using Sklep.PortalWWW.Security;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
[Route("api/portal")]
public class PortalContentController : PortalBaseController
{
    private readonly IPortalContentService _portalContentService;
    private readonly IAuthService _authService;

    public PortalContentController(
        IPortalContentService portalContentService,
        IAuthService authService)
    {
        _portalContentService = portalContentService;
        _authService = authService;
    }

    [HttpGet("dashboard-content")]
    public async Task<IActionResult> GetDashboardContent([FromServices] PortalZoneContext portalZoneContext)
    {
        var content = await _portalContentService.GetDashboardContent(portalZoneContext.Zone);
        return Ok(content);
    }

    [HttpGet("announcements")]
    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    public async Task<IActionResult> GetAnnouncements()
    {
        var announcements = await _portalContentService.GetAnnouncementList();
        return Ok(announcements);
    }

    [HttpGet("announcements/{id:int}")]
    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    public async Task<IActionResult> GetAnnouncement(int id)
    {
        var announcement = await _portalContentService.GetAnnouncementForm(id);
        return announcement is null ? NotFound() : Ok(announcement);
    }

    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    [HttpPost("announcements")]
    public async Task<IActionResult> CreateAnnouncement([FromBody] CreatePortalAnnouncementRequest request)
    {
        try
        {
            var authorWorkerId = await ResolveAuthorWorkerIdAsync();
            var announcement = await _portalContentService.CreateAnnouncement(request, authorWorkerId);
            return CreatedAtAction(nameof(GetAnnouncement), new { id = announcement.Id }, announcement);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    [HttpPut("announcements/{id:int}")]
    public async Task<IActionResult> UpdateAnnouncement(int id, [FromBody] UpdatePortalAnnouncementRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var announcement = await _portalContentService.UpdateAnnouncement(request);
            return announcement is null ? NotFound() : Ok(announcement);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    [HttpDelete("announcements/{id:int}")]
    public async Task<IActionResult> DeleteAnnouncement(int id)
    {
        await _portalContentService.DeleteAnnouncement(id);
        return Ok();
    }

    [HttpGet("news")]
    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    public async Task<IActionResult> GetNewsArticles()
    {
        var articles = await _portalContentService.GetNewsArticleList();
        return Ok(articles);
    }

    [HttpGet("news/{id:int}")]
    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    public async Task<IActionResult> GetNewsArticle(int id)
    {
        var article = await _portalContentService.GetNewsArticleForm(id);
        return article is null ? NotFound() : Ok(article);
    }

    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    [HttpPost("news")]
    public async Task<IActionResult> CreateNewsArticle([FromBody] CreatePortalNewsArticleRequest request)
    {
        try
        {
            var authorWorkerId = await ResolveAuthorWorkerIdAsync();
            var article = await _portalContentService.CreateNewsArticle(request, authorWorkerId);
            return CreatedAtAction(nameof(GetNewsArticle), new { id = article.Id }, article);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    [HttpPut("news/{id:int}")]
    public async Task<IActionResult> UpdateNewsArticle(int id, [FromBody] UpdatePortalNewsArticleRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var article = await _portalContentService.UpdateNewsArticle(request);
            return article is null ? NotFound() : Ok(article);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [RequirePortalZone(PortalZoneNames.Employee)]
    [RequirePortalFunction(PortalFunctionCodes.Marketing)]
    [HttpDelete("news/{id:int}")]
    public async Task<IActionResult> DeleteNewsArticle(int id)
    {
        await _portalContentService.DeleteNewsArticle(id);
        return Ok();
    }

    private async Task<int?> ResolveAuthorWorkerIdAsync()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return null;
        }

        var currentUser = await _authService.GetCurrentUser(userId);
        return currentUser?.WorkerId;
    }
}
