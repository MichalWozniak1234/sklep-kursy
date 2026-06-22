using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.PortalWWW.Security;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
[Route("api/course-attachments")]
public class CourseAttachmentsController : PortalBaseController
{
    private readonly ICourseAttachmentAccessService _courseAttachmentAccessService;
    private readonly ICourseAttachmentStorageService _courseAttachmentStorageService;
    private readonly PortalZoneContext _portalZoneContext;

    public CourseAttachmentsController(
        ICourseAttachmentAccessService courseAttachmentAccessService,
        ICourseAttachmentStorageService courseAttachmentStorageService,
        PortalZoneContext portalZoneContext)
    {
        _courseAttachmentAccessService = courseAttachmentAccessService;
        _courseAttachmentStorageService = courseAttachmentStorageService;
        _portalZoneContext = portalZoneContext;
    }

    [HttpGet("download")]
    public async Task<IActionResult> Download([FromQuery] string path, CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(path))
        {
            return BadRequest(new { message = "Brak ścieżki pliku." });
        }

        if (!await _courseAttachmentAccessService.CanAccessAttachmentAsync(
                userId,
                _portalZoneContext.Zone,
                path,
                cancellationToken))
        {
            return NotFound();
        }

        var attachment = await _courseAttachmentStorageService.TryOpenAttachmentAsync(path, cancellationToken);
        if (attachment is null)
        {
            return NotFound();
        }

        return File(attachment.Value.Content, attachment.Value.ContentType, attachment.Value.FileName);
    }
}
