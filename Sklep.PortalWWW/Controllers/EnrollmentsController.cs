using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;

namespace Sklep.PortalWWW.Controllers;

[Authorize(Roles = RoleNames.Student)]
public class EnrollmentsController : PortalBaseController
{
    private readonly IPortalMyCoursesService _portalMyCoursesService;

    public EnrollmentsController(IPortalMyCoursesService portalMyCoursesService)
    {
        _portalMyCoursesService = portalMyCoursesService;
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyCourses()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (User.IsInRole(RoleNames.Customer))
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new
                {
                    message =
                        "Konto Customer nie ma dostępu do listy kursów studenckich. Zaloguj się osobnym kontem Student."
                });
        }

        var courses = await _portalMyCoursesService.GetMyCoursesForStudentUserAsync(userId);
        return Ok(courses);
    }
}
