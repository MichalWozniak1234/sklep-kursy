using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.PortalSchedule;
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

    [HttpGet("me/semesters")]
    public async Task<IActionResult> GetSemesters()
    {
        return Ok(await _portalScheduleService.GetSemestersAsync());
    }

    [HttpGet("me/filter-options")]
    public async Task<IActionResult> GetFilterOptions([FromQuery] PortalScheduleFilterOptionsQuery query)
    {
        if (query.SemesterId <= 0)
        {
            return BadRequest(new { message = "Wybierz semestr." });
        }

        return Ok(await _portalScheduleService.GetFilterOptionsAsync(query));
    }

    [HttpGet("me/range")]
    public async Task<IActionResult> GetRange(
        [FromQuery] PortalScheduleRangeQuery query,
        [FromServices] PortalZoneContext portalZoneContext)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (query.SemesterId <= 0)
        {
            return BadRequest(new { message = "Wybierz semestr." });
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

        try
        {
            var response = await _portalScheduleService.GetRangeAsync(
                userId,
                includeStudentCourses,
                includeEmployeeCourses,
                query);
            return Ok(response);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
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
