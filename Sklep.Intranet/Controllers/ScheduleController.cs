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

    public ScheduleController(IScheduleService scheduleService)
    {
        _scheduleService = scheduleService;
    }

    [HttpGet("weeks")]
    public async Task<IActionResult> GetWeekMeetings(
        [FromQuery] int semesterId,
        [FromQuery] DateTime weekStartUtc,
        [FromQuery] int[]? courseIds,
        [FromQuery] int[]? courseGroupIds,
        [FromQuery] int[]? lecturerIds,
        [FromQuery] int[]? roomIds,
        [FromQuery] int[]? statuses)
    {
        var result = await _scheduleService.GetWeekMeetingsAsync(
            semesterId,
            weekStartUtc,
            courseIds,
            courseGroupIds,
            lecturerIds,
            roomIds,
            statuses);

        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("courses")]
    public async Task<IActionResult> GetCourses([FromQuery] int semesterId)
    {
        var result = await _scheduleService.GetCoursesAsync(semesterId);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("courses/{courseId:int}")]
    public async Task<IActionResult> GetCourseMeetings(int courseId)
    {
        var result = await _scheduleService.GetCourseMeetingsAsync(courseId);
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
}
