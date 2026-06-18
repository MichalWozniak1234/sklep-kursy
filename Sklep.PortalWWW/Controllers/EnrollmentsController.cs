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
    private readonly IPortalStudentMeetingService _portalStudentMeetingService;
    private readonly PortalZoneContext _portalZoneContext;

    public EnrollmentsController(
        IPortalMyCoursesService portalMyCoursesService,
        IPortalStudentMeetingService portalStudentMeetingService,
        PortalZoneContext portalZoneContext)
    {
        _portalMyCoursesService = portalMyCoursesService;
        _portalStudentMeetingService = portalStudentMeetingService;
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

    [HttpGet("me/courses/{courseId:int}")]
    public async Task<IActionResult> GetMyCourseDetail(int courseId)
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
                    message = "Ta strefa konta nie ma dostępu do szczegółów kursu studenta."
                });
        }

        var course = await _portalMyCoursesService.GetMyCourseDetailForStudentUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        return Ok(course);
    }

    [HttpGet("me/courses/{courseId:int}/meetings")]
    public async Task<IActionResult> GetMyCourseMeetings(int courseId, [FromQuery] int? deliveryId)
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
                    message = "Ta strefa konta nie ma dostępu do spotkań studenta."
                });
        }

        var course = await _portalMyCoursesService.GetMyCourseDetailForStudentUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        var meetings = await _portalStudentMeetingService.GetMeetingsForStudentUserAsync(
            userId,
            courseId,
            deliveryId);
        return Ok(meetings);
    }

    [HttpGet("me/courses/{courseId:int}/meetings/{meetingId:int}")]
    public async Task<IActionResult> GetMyCourseMeetingDetail(int courseId, int meetingId)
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
                    message = "Ta strefa konta nie ma dostępu do szczegółów spotkania studenta."
                });
        }

        var meeting = await _portalStudentMeetingService.GetMeetingDetailForStudentUserAsync(
            userId,
            courseId,
            meetingId);
        if (meeting is null)
        {
            return NotFound();
        }

        return Ok(meeting);
    }

    [HttpGet("me/courses/{courseId:int}/attendance-stats")]
    public async Task<IActionResult> GetMyCourseAttendanceStats(int courseId, [FromQuery] int? deliveryId)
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
                    message = "Ta strefa konta nie ma dostępu do statystyk obecności studenta."
                });
        }

        var course = await _portalMyCoursesService.GetMyCourseDetailForStudentUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        var stats = await _portalStudentMeetingService.GetAttendanceStatsForStudentUserAsync(
            userId,
            courseId,
            deliveryId);
        return Ok(stats);
    }
}
