using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.LecturerCourses;
using Sklep.PortalWWW.Security;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
[Route("api/lecturer-courses")]
public class LecturerCoursesController : PortalBaseController
{
    private readonly IPortalLecturerCoursesService _portalLecturerCoursesService;
    private readonly IPortalLecturerMeetingService _portalLecturerMeetingService;
    private readonly PortalZoneContext _portalZoneContext;

    public LecturerCoursesController(
        IPortalLecturerCoursesService portalLecturerCoursesService,
        IPortalLecturerMeetingService portalLecturerMeetingService,
        PortalZoneContext portalZoneContext)
    {
        _portalLecturerCoursesService = portalLecturerCoursesService;
        _portalLecturerMeetingService = portalLecturerMeetingService;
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

        if (_portalZoneContext.Zone != PortalZoneNames.Employee)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new
                {
                    message = "Ta strefa konta nie ma dostępu do listy kursów prowadzącego."
                });
        }

        var courses = await _portalLecturerCoursesService.GetMyCoursesForLecturerUserAsync(userId);
        return Ok(courses);
    }

    [HttpGet("me/{courseId:int}")]
    public async Task<IActionResult> GetMyCourseDetail(int courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (_portalZoneContext.Zone != PortalZoneNames.Employee)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new
                {
                    message = "Ta strefa konta nie ma dostępu do szczegółów kursu prowadzącego."
                });
        }

        var course = await _portalLecturerCoursesService.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        return Ok(course);
    }

    [HttpGet("me/{courseId:int}/meetings")]
    public async Task<IActionResult> GetMyCourseMeetings(int courseId, [FromQuery] int? deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (_portalZoneContext.Zone != PortalZoneNames.Employee)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new
                {
                    message = "Ta strefa konta nie ma dostępu do spotkań prowadzącego."
                });
        }

        var course = await _portalLecturerCoursesService.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        var meetings = await _portalLecturerMeetingService.GetMeetingsForLecturerUserAsync(
            userId,
            courseId,
            deliveryId);
        return Ok(meetings);
    }

    [HttpGet("me/{courseId:int}/meetings/{meetingId:int}/attendance")]
    public async Task<IActionResult> GetMyCourseMeetingAttendance(int courseId, int meetingId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (_portalZoneContext.Zone != PortalZoneNames.Employee)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new
                {
                    message = "Ta strefa konta nie ma dostępu do obecności prowadzącego."
                });
        }

        var sheet = await _portalLecturerMeetingService.GetAttendanceSheetForLecturerUserAsync(
            userId,
            courseId,
            meetingId);
        if (sheet is null)
        {
            return NotFound();
        }

        return Ok(sheet);
    }

    [HttpPut("me/{courseId:int}/meetings/{meetingId:int}/attendance")]
    public async Task<IActionResult> SaveMyCourseMeetingAttendance(
        int courseId,
        int meetingId,
        [FromBody] SaveLecturerMeetingAttendanceRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (_portalZoneContext.Zone != PortalZoneNames.Employee)
        {
            return StatusCode(
                StatusCodes.Status403Forbidden,
                new
                {
                    message = "Ta strefa konta nie ma dostępu do zapisu obecności prowadzącego."
                });
        }

        try
        {
            var sheet = await _portalLecturerMeetingService.SaveAttendanceForLecturerUserAsync(
                userId,
                courseId,
                meetingId,
                request);
            if (sheet is null)
            {
                return NotFound();
            }

            return Ok(sheet);
        }
        catch (InvalidOperationException exception)
        {
            return StatusCode(
                StatusCodes.Status409Conflict,
                new
                {
                    message = exception.Message
                });
        }
    }
}
