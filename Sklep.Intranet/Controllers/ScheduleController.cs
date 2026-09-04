using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Schedule;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/schedule")]
[Authorize(Roles = RoleNames.Admin)]
public class ScheduleController : ControllerBase
{
    private readonly IScheduleService _scheduleService;
    private readonly IScheduleExportService _scheduleExportService;
    private readonly IScheduleSettingsProvider _scheduleSettingsProvider;

    public ScheduleController(
        IScheduleService scheduleService,
        IScheduleExportService scheduleExportService,
        IScheduleSettingsProvider scheduleSettingsProvider)
    {
        _scheduleService = scheduleService;
        _scheduleExportService = scheduleExportService;
        _scheduleSettingsProvider = scheduleSettingsProvider;
    }

    [HttpGet("settings")]
    public async Task<IActionResult> GetSettings()
    {
        return Ok(await _scheduleSettingsProvider.GetSettingsAsync());
    }

    [HttpGet("weeks")]
    public async Task<IActionResult> GetWeekMeetings(
        [FromQuery] int semesterId,
        [FromQuery] DateTime weekStartUtc,
        [FromQuery] int[]? courseIds,
        [FromQuery] int[]? courseGroupIds,
        [FromQuery] int[]? studentGroupIds,
        [FromQuery] int[]? studentProfileIds,
        [FromQuery] int[]? lecturerIds,
        [FromQuery] int[]? roomIds,
        [FromQuery] int[]? statuses,
        [FromQuery] int[]? timeGridIds)
    {
        var result = await _scheduleService.GetWeekMeetingsAsync(
            semesterId,
            weekStartUtc,
            courseIds,
            courseGroupIds,
            studentGroupIds,
            studentProfileIds,
            lecturerIds,
            roomIds,
            statuses,
            timeGridIds);

        return result is null ? NotFound() : Ok(result);
    }

    /// <summary>
    /// Spotkania w przedziale czasu (np. wiele dni siatki semestralnej). Zakres jest przycinany do dat semestru.
    /// Okno jak w tygodniu: <c>StartAt &lt; dateToUtc</c> oraz <c>EndAt &gt; dateFromUtc</c>.
    /// Gdy podano dokładnie jedną siatkę (<c>timeGridId</c> albo pojedynczy element <c>timeGridIds</c>),
    /// wynik jest dodatkowo filtrowany po datach z efektywnego kalendarza tej siatki.
    /// </summary>
    [HttpGet("range")]
    public async Task<IActionResult> GetRangeMeetings(
        [FromQuery] int semesterId,
        [FromQuery] DateTime dateFromUtc,
        [FromQuery] DateTime dateToUtc,
        [FromQuery] int[]? courseIds,
        [FromQuery] int[]? courseGroupIds,
        [FromQuery] int[]? studentGroupIds,
        [FromQuery] int[]? studentProfileIds,
        [FromQuery] int[]? lecturerIds,
        [FromQuery] int[]? roomIds,
        [FromQuery] int[]? statuses,
        [FromQuery] int? timeGridId,
        [FromQuery] int[]? timeGridIds)
    {
        if (dateFromUtc >= dateToUtc)
        {
            return BadRequest("dateFromUtc musi byc wczesniejsze niz dateToUtc.");
        }

        var result = await _scheduleService.GetRangeMeetingsAsync(
            semesterId,
            dateFromUtc,
            dateToUtc,
            courseIds,
            courseGroupIds,
            studentGroupIds,
            studentProfileIds,
            lecturerIds,
            roomIds,
            statuses,
            timeGridId,
            timeGridIds);

        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("courses")]
    public async Task<IActionResult> GetCourses([FromQuery] ScheduleCourseListQuery query)
    {
        var result = await _scheduleService.GetCoursesAsync(query);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("course-groups")]
    public async Task<IActionResult> GetScheduleCourseGroups([FromQuery] ScheduleFilterListQuery query)
    {
        var result = await _scheduleService.GetScheduleCourseGroupsAsync(query);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("student-groups")]
    public async Task<IActionResult> GetScheduleStudentGroups([FromQuery] ScheduleFilterListQuery query)
    {
        var result = await _scheduleService.GetScheduleStudentGroupsAsync(query);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("room-occupancy")]
    public async Task<IActionResult> GetRoomOccupancy(
        [FromQuery] int semesterId,
        [FromQuery] DateTime dateFromUtc,
        [FromQuery] DateTime dateToUtc)
    {
        if (dateFromUtc >= dateToUtc)
        {
            return BadRequest("dateFromUtc musi byc wczesniejsze niz dateToUtc.");
        }

        var result = await _scheduleService.GetRoomOccupancyAsync(semesterId, dateFromUtc, dateToUtc);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("related-course-ids")]
    public async Task<IActionResult> GetRelatedCourseIds(
        [FromQuery] int semesterId,
        [FromQuery] int[]? courseGroupIds,
        [FromQuery] int[]? studentGroupIds,
        [FromQuery] int[]? studentProfileIds)
    {
        var result = await _scheduleService.GetRelatedCourseIdsAsync(
            semesterId,
            courseGroupIds,
            studentGroupIds,
            studentProfileIds);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("courses/{courseId:int}")]
    public async Task<IActionResult> GetCourseMeetings(int courseId)
    {
        var result = await _scheduleService.GetCourseMeetingsAsync(courseId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("courses/{courseId:int}/context")]
    public async Task<IActionResult> GetCourseContext(int courseId)
    {
        var result = await _scheduleService.GetCourseContextAsync(courseId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("meetings/{meetingId:int}/reschedule-suggestion")]
    public async Task<IActionResult> SuggestReschedule(
        int meetingId,
        [FromBody] ScheduleRescheduleSuggestionRequest request)
    {
        var result = await _scheduleService.SuggestRescheduleAsync(meetingId, request);
        return Ok(result);
    }

    [HttpPost("courses/{courseId:int}/generate-preview")]
    public async Task<IActionResult> GenerateCoursePreview(
        int courseId,
        [FromBody] ScheduleGenerateCoursePreviewRequest request)
    {
        var result = await _scheduleService.GenerateCoursePreviewAsync(courseId, request);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("conflicts/preview")]
    public async Task<IActionResult> PreviewConflicts([FromBody] ScheduleSaveRequest request)
    {
        var result = await _scheduleService.PreviewConflictsAsync(request);
        return Ok(result);
    }

    [HttpPost("wizard/block-availability")]
    public async Task<IActionResult> EvaluateWizardBlockAvailability(
        [FromBody] ScheduleWizardBlockAvailabilityRequest request)
    {
        var result = await _scheduleService.EvaluateWizardBlockAvailabilityAsync(request);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("save")]
    public async Task<IActionResult> Save([FromBody] ScheduleSaveRequest request)
    {
        var result = await _scheduleService.SaveAsync(request);
        if (!result.CanSave)
        {
            return Conflict(result);
        }

        return Ok(result);
    }

    [HttpPost("export/pdf")]
    public async Task<IActionResult> ExportPdf([FromBody] ScheduleExportRequest request)
    {
        var result = await _scheduleExportService.ExportPdfAsync(request);
        return result is null
            ? NotFound()
            : File(result.Content, result.ContentType, result.FileName);
    }

    [HttpPost("export/ical")]
    public async Task<IActionResult> ExportICal([FromBody] ScheduleExportRequest request)
    {
        var result = await _scheduleExportService.ExportICalAsync(request);
        return result is null
            ? NotFound()
            : File(result.Content, result.ContentType, result.FileName);
    }
}
