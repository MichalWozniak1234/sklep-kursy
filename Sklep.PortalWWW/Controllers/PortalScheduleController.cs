using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.PortalWWW.Security;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
[Route("api/schedule")]
public class PortalScheduleController : PortalBaseController
{
    private readonly IPortalScheduleService _portalScheduleService;

    public PortalScheduleController(IPortalScheduleService portalScheduleService)
    {
        _portalScheduleService = portalScheduleService;
    }

    [HttpGet("me/week")]
    public async Task<IActionResult> GetMyWeek(
        [FromQuery] DateTime? weekStartUtc,
        [FromServices] PortalZoneContext portalZoneContext)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var includeStudentCourses =
            portalZoneContext.Zone == PortalZoneNames.Student ||
            User.IsInRole(RoleNames.Student);
        var includeEmployeeCourses =
            portalZoneContext.Zone == PortalZoneNames.Employee ||
            User.IsInRole(RoleNames.Employee);

        if (!includeStudentCourses && !includeEmployeeCourses)
        {
            return Forbid();
        }

        var response = await _portalScheduleService.GetMyWeekAsync(
            userId,
            includeStudentCourses,
            includeEmployeeCourses,
            weekStartUtc ?? DateTime.UtcNow);

        return Ok(response);
    }
}
