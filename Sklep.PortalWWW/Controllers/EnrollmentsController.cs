using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.PortalWWW.Security;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
public class EnrollmentsController : PortalBaseController
{
    private readonly IPortalMyCoursesService _portalMyCoursesService;
    private readonly PortalZoneContext _portalZoneContext;

    public EnrollmentsController(
        IPortalMyCoursesService portalMyCoursesService,
        PortalZoneContext portalZoneContext)
    {
        _portalMyCoursesService = portalMyCoursesService;
        _portalZoneContext = portalZoneContext;
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyCourses()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (_portalZoneContext.Zone != PortalZoneNames.Student)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new
                {
                    message = "Ta strefa konta nie ma dostępu do listy kursów studenta."
                });
        }

        var courses = await _portalMyCoursesService.GetMyCoursesForStudentUserAsync(userId);
        return Ok(courses);
    }
}
