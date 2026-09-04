using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.LecturerCourses;
using Sklep.Models.Requests.Syllabus;
using Sklep.PortalWWW.Security;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
[RequirePortalZone(PortalZoneNames.Employee)]
[Route("api/lecturer-courses")]
public class LecturerCoursesController : PortalBaseController
{
    private readonly IPortalLecturerCoursesService _portalLecturerCoursesService;
    private readonly IPortalLecturerMeetingService _portalLecturerMeetingService;
    private readonly IPortalLecturerGradeService _portalLecturerGradeService;
    private readonly IPortalLecturerTaskService _portalLecturerTaskService;
    private readonly IPortalLecturerTestService _portalLecturerTestService;
    private readonly IPortalNotificationService _portalNotificationService;
    private readonly ICourseAttachmentStorageService _courseAttachmentStorageService;
    private readonly IPortalCourseMaterialService _portalCourseMaterialService;
    private readonly IPortalCourseSyllabusService _portalCourseSyllabusService;

    public LecturerCoursesController(
        IPortalLecturerCoursesService portalLecturerCoursesService,
        IPortalLecturerMeetingService portalLecturerMeetingService,
        IPortalLecturerGradeService portalLecturerGradeService,
        IPortalLecturerTaskService portalLecturerTaskService,
        IPortalLecturerTestService portalLecturerTestService,
        IPortalNotificationService portalNotificationService,
        ICourseAttachmentStorageService courseAttachmentStorageService,
        IPortalCourseMaterialService portalCourseMaterialService,
        IPortalCourseSyllabusService portalCourseSyllabusService)
    {
        _portalLecturerCoursesService = portalLecturerCoursesService;
        _portalLecturerMeetingService = portalLecturerMeetingService;
        _portalLecturerGradeService = portalLecturerGradeService;
        _portalLecturerTaskService = portalLecturerTaskService;
        _portalLecturerTestService = portalLecturerTestService;
        _portalNotificationService = portalNotificationService;
        _courseAttachmentStorageService = courseAttachmentStorageService;
        _portalCourseMaterialService = portalCourseMaterialService;
        _portalCourseSyllabusService = portalCourseSyllabusService;
    }

    [HttpGet("me/courses-context")]
    public async Task<IActionResult> GetMyCoursesContext()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var context = await _portalLecturerCoursesService.GetCoursesContextForLecturerUserAsync(userId);
        return Ok(context);
    }

    [HttpGet("me/active-courses-count")]
    public async Task<IActionResult> GetMyActiveCoursesCount()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var count = await _portalLecturerCoursesService.CountMyActiveCoursesForLecturerUserAsync(userId);
        return Ok(new { activeCoursesCount = count });
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyCourses([FromQuery] int? semesterId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var courses = await _portalLecturerCoursesService.GetMyCoursesForLecturerUserAsync(userId, semesterId);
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

        var course = await _portalLecturerCoursesService.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        return Ok(course);
    }

    [HttpGet("me/{courseId:int}/syllabus")]
    public async Task<IActionResult> GetMyCourseSyllabus(int courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var syllabus = await _portalCourseSyllabusService.GetForLecturerAsync(userId, courseId);
        if (syllabus is null)
        {
            return NotFound();
        }

        return Ok(syllabus);
    }

    [HttpPut("me/{courseId:int}/syllabus")]
    public async Task<IActionResult> SaveMyCourseSyllabus(int courseId, [FromBody] SaveCourseSyllabusRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var syllabus = await _portalCourseSyllabusService.SaveForLecturerAsync(userId, courseId, request);
            if (syllabus is null)
            {
                return NotFound();
            }

            return Ok(syllabus);
        }
        catch (UnauthorizedAccessException exception)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpGet("me/{courseId:int}/meetings")]
    public async Task<IActionResult> GetMyCourseMeetings(int courseId, [FromQuery] int? deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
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

    [HttpGet("me/{courseId:int}/grades/components")]
    public async Task<IActionResult> GetMyCourseGradeComponents(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var course = await _portalLecturerCoursesService.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        var components = await _portalLecturerGradeService.GetComponentsAsync(userId, courseId, deliveryId);
        return Ok(components);
    }

    [HttpPost("me/{courseId:int}/grades/components")]
    public async Task<IActionResult> CreateMyCourseGradeComponent(
        int courseId,
        [FromBody] CreateLecturerCourseGradeComponentRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var component = await _portalLecturerGradeService.CreateComponentAsync(userId, courseId, request);
            if (component is null)
            {
                return NotFound();
            }

            return Ok(component);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("me/{courseId:int}/grades/components/{componentId:int}")]
    public async Task<IActionResult> UpdateMyCourseGradeComponent(
        int courseId,
        int componentId,
        [FromBody] UpdateLecturerCourseGradeComponentRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (request.Id != componentId)
        {
            return BadRequest(new { message = "Identyfikator komponentu w adresie i treści żądania muszą być zgodne." });
        }

        try
        {
            var component = await _portalLecturerGradeService.UpdateComponentAsync(userId, courseId, request);
            if (component is null)
            {
                return NotFound();
            }

            return Ok(component);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("me/{courseId:int}/grades/components/{componentId:int}")]
    public async Task<IActionResult> DeleteMyCourseGradeComponent(int courseId, int componentId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var deleted = await _portalLecturerGradeService.DeleteComponentAsync(userId, courseId, componentId);
        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }

    [HttpGet("me/{courseId:int}/grades")]
    public async Task<IActionResult> GetMyCourseGrades(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var sheet = await _portalLecturerGradeService.GetGradeSheetAsync(userId, courseId, deliveryId);
        if (sheet is null)
        {
            return NotFound();
        }

        return Ok(sheet);
    }

    [HttpPut("me/{courseId:int}/grades")]
    public async Task<IActionResult> SaveMyCourseGrades(
        int courseId,
        [FromQuery] int deliveryId,
        [FromBody] SaveLecturerCourseGradeRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var sheet = await _portalLecturerGradeService.SaveGradesAsync(
                userId,
                courseId,
                deliveryId,
                request);
            if (sheet is null)
            {
                return NotFound();
            }

            var notifiedMemberIds = request.Rows
                .Where(row => row.Entries.Any(entry => entry.EarnedPoints.HasValue))
                .Select(row => row.CourseGroupMemberId);
            await _portalNotificationService.NotifyCourseGradesSavedAsync(courseId, deliveryId, notifiedMemberIds);

            return Ok(sheet);
        }
        catch (InvalidOperationException exception)
        {
            return StatusCode(StatusCodes.Status409Conflict, new { message = exception.Message });
        }
    }

    [HttpGet("me/{courseId:int}/journal")]
    public async Task<IActionResult> GetMyCourseJournal(
        int courseId,
        [FromQuery] int deliveryId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 40)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var journal = await _portalLecturerGradeService.GetJournalForLecturerUserAsync(
            userId,
            courseId,
            deliveryId,
            page,
            pageSize);
        if (journal is null)
        {
            return NotFound();
        }

        return Ok(journal);
    }

    [HttpGet("me/{courseId:int}/final-grades")]
    public async Task<IActionResult> GetMyCourseFinalGrades(int courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var sheet = await _portalLecturerGradeService.GetFinalGradeSheetAsync(userId, courseId);
        if (sheet is null)
        {
            return NotFound();
        }

        return Ok(sheet);
    }

    [HttpPut("me/{courseId:int}/final-grades")]
    public async Task<IActionResult> SaveMyCourseFinalGrades(
        int courseId,
        [FromBody] SaveLecturerCourseFinalGradesRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var sheet = await _portalLecturerGradeService.SaveFinalGradesAsync(userId, courseId, request);
            if (sheet is null)
            {
                return NotFound();
            }

            var notifiedMemberIds = request.Rows
                .Where(row => row.FinalGradeValue.HasValue)
                .Select(row => row.CourseGroupMemberId);
            await _portalNotificationService.NotifyCourseFinalGradesSavedAsync(courseId, notifiedMemberIds);

            return Ok(sheet);
        }
        catch (InvalidOperationException exception)
        {
            return StatusCode(StatusCodes.Status409Conflict, new { message = exception.Message });
        }
    }

    [HttpGet("me/{courseId:int}/grade-stats")]
    public async Task<IActionResult> GetMyCourseGradeStats(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var course = await _portalLecturerCoursesService.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        var stats = await _portalLecturerGradeService.GetGradeStatsAsync(userId, courseId, deliveryId);
        return Ok(stats);
    }

    [HttpGet("me/available-tests-count")]
    public async Task<IActionResult> GetMyAvailableTestsCount()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var count = await _portalLecturerTestService.CountAllTestsForLecturerUserAsync(userId);
        return Ok(new { availableTestsCount = count });
    }

    [HttpGet("me/tests")]
    public async Task<IActionResult> GetMyTests([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var tests = await _portalLecturerTestService.GetAllTestsForLecturerUserAsync(userId, page, pageSize);
        return Ok(tests);
    }

    [HttpGet("me/{courseId:int}/tasks")]
    public async Task<IActionResult> GetMyCourseTasks(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var course = await _portalLecturerCoursesService.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        var tasks = await _portalLecturerTaskService.GetTasksAsync(userId, courseId, deliveryId);
        return Ok(tasks);
    }

    [HttpGet("me/{courseId:int}/tasks/{taskId:int}")]
    public async Task<IActionResult> GetMyCourseTaskDetail(int courseId, int taskId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var task = await _portalLecturerTaskService.GetTaskDetailAsync(userId, courseId, taskId);
        if (task is null)
        {
            return NotFound();
        }

        return Ok(task);
    }

    [HttpPost("me/{courseId:int}/tasks")]
    public async Task<IActionResult> CreateMyCourseTask(
        int courseId,
        [FromBody] CreateLecturerCourseTaskRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var task = await _portalLecturerTaskService.CreateTaskAsync(userId, courseId, request);
            if (task is null)
            {
                return NotFound();
            }

            await _portalNotificationService.NotifyCourseTaskCreatedAsync(courseId, task.Id);

            return Ok(task);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("me/{courseId:int}/tasks/{taskId:int}")]
    public async Task<IActionResult> UpdateMyCourseTask(
        int courseId,
        int taskId,
        [FromBody] UpdateLecturerCourseTaskRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (request.Id != taskId)
        {
            return BadRequest(new { message = "Identyfikator zadania w adresie i treści żądania muszą być zgodne." });
        }

        try
        {
            var task = await _portalLecturerTaskService.UpdateTaskAsync(userId, courseId, request);
            if (task is null)
            {
                return NotFound();
            }

            return Ok(task);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("me/{courseId:int}/tasks/{taskId:int}")]
    public async Task<IActionResult> DeleteMyCourseTask(int courseId, int taskId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var existingTask = await _portalLecturerTaskService.GetTaskDetailAsync(userId, courseId, taskId);
        if (existingTask is null)
        {
            return NotFound();
        }

        await _courseAttachmentStorageService.TryDeleteAttachmentAsync(existingTask.AttachmentUrl);
        var deleted = await _portalLecturerTaskService.DeleteTaskAsync(userId, courseId, taskId);
        return deleted ? NoContent() : NotFound();
    }

    [HttpPost("me/{courseId:int}/tasks/{taskId:int}/attachment")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<IActionResult> UploadMyCourseTaskAttachment(
        int courseId,
        int taskId,
        IFormFile file)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (file.Length == 0)
        {
            return BadRequest(new { message = "Plik jest pusty." });
        }

        var existingTask = await _portalLecturerTaskService.GetTaskDetailAsync(userId, courseId, taskId);
        if (existingTask is null)
        {
            return NotFound();
        }

        try
        {
            await _courseAttachmentStorageService.TryDeleteAttachmentAsync(existingTask.AttachmentUrl);
            await using var stream = file.OpenReadStream();
            var (url, fileName) = await _courseAttachmentStorageService.SaveAttachmentAsync(
                courseId,
                "tasks",
                taskId,
                stream,
                file.ContentType,
                file.FileName);

            var task = await _portalLecturerTaskService.UpdateTaskAttachmentAsync(
                userId,
                courseId,
                taskId,
                url,
                fileName);

            return Ok(task);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("me/{courseId:int}/tasks/{taskId:int}/submissions")]
    public async Task<IActionResult> GetMyCourseTaskSubmissions(int courseId, int taskId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var summary = await _portalLecturerTaskService.GetTaskSubmissionsAsync(userId, courseId, taskId);
        if (summary is null)
        {
            return NotFound();
        }

        return Ok(summary);
    }

    [HttpGet("me/{courseId:int}/tasks/{taskId:int}/submissions/{submissionId:int}")]
    public async Task<IActionResult> GetMyCourseTaskSubmissionDetail(
        int courseId,
        int taskId,
        int submissionId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var submission = await _portalLecturerTaskService.GetTaskSubmissionDetailAsync(
            userId,
            courseId,
            taskId,
            submissionId);

        if (submission is null)
        {
            return NotFound();
        }

        return Ok(submission);
    }

    [HttpPut("me/{courseId:int}/tasks/{taskId:int}/submissions/{submissionId:int}/grade")]
    public async Task<IActionResult> GradeMyCourseTaskSubmission(
        int courseId,
        int taskId,
        int submissionId,
        [FromBody] GradeLecturerCourseTaskSubmissionRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var submission = await _portalLecturerTaskService.GradeTaskSubmissionAsync(
                userId,
                courseId,
                taskId,
                submissionId,
                request);

            if (submission is null)
            {
                return NotFound();
            }

            await _portalNotificationService.NotifyTaskSubmissionGradedAsync(courseId, taskId, submissionId);

            return Ok(submission);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("me/{courseId:int}/tests")]
    public async Task<IActionResult> GetMyCourseTests(int courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var course = await _portalLecturerCoursesService.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        var tests = await _portalLecturerTestService.GetTestsForCourseAsync(userId, courseId);
        return Ok(tests);
    }

    [HttpGet("me/{courseId:int}/tests/{testId:int}")]
    public async Task<IActionResult> GetMyCourseTestDetail(int courseId, int testId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var test = await _portalLecturerTestService.GetTestDetailAsync(userId, courseId, testId);
        if (test is null)
        {
            return NotFound();
        }

        return Ok(test);
    }

    [HttpPost("me/{courseId:int}/tests")]
    public async Task<IActionResult> CreateMyCourseTest(
        int courseId,
        [FromBody] CreateLecturerCourseTestRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var test = await _portalLecturerTestService.CreateTestAsync(userId, courseId, request);
            if (test is null)
            {
                return NotFound();
            }

            await _portalNotificationService.NotifyCourseTestCreatedAsync(courseId, test.Id);

            return Ok(test);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("me/{courseId:int}/tests/{testId:int}")]
    public async Task<IActionResult> UpdateMyCourseTest(
        int courseId,
        int testId,
        [FromBody] UpdateLecturerCourseTestRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (request.Id != testId)
        {
            return BadRequest(new { message = "Identyfikator testu w adresie i treści żądania muszą być zgodne." });
        }

        try
        {
            var test = await _portalLecturerTestService.UpdateTestAsync(userId, courseId, request);
            if (test is null)
            {
                return NotFound();
            }

            return Ok(test);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("me/{courseId:int}/tests/{testId:int}")]
    public async Task<IActionResult> DeleteMyCourseTest(int courseId, int testId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var existingTest = await _portalLecturerTestService.GetTestDetailAsync(userId, courseId, testId);
        if (existingTest is null)
        {
            return NotFound();
        }

        await _courseAttachmentStorageService.TryDeleteAttachmentAsync(existingTest.AttachmentUrl);
        var deleted = await _portalLecturerTestService.DeleteTestAsync(userId, courseId, testId);
        return deleted ? NoContent() : NotFound();
    }

    [HttpPost("me/{courseId:int}/tests/{testId:int}/attachment")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<IActionResult> UploadMyCourseTestAttachment(
        int courseId,
        int testId,
        IFormFile file)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (file.Length == 0)
        {
            return BadRequest(new { message = "Plik jest pusty." });
        }

        var existingTest = await _portalLecturerTestService.GetTestDetailAsync(userId, courseId, testId);
        if (existingTest is null)
        {
            return NotFound();
        }

        try
        {
            await _courseAttachmentStorageService.TryDeleteAttachmentAsync(existingTest.AttachmentUrl);
            await using var stream = file.OpenReadStream();
            var (url, fileName) = await _courseAttachmentStorageService.SaveAttachmentAsync(
                courseId,
                "tests",
                testId,
                stream,
                file.ContentType,
                file.FileName);

            var test = await _portalLecturerTestService.UpdateTestAttachmentAsync(
                userId,
                courseId,
                testId,
                url,
                fileName);

            return Ok(test);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("me/{courseId:int}/materials")]
    public async Task<IActionResult> GetMyCourseMaterials(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var library = await _portalCourseMaterialService.GetLibraryForLecturerAsync(userId, courseId, deliveryId);
        if (library is null)
        {
            return NotFound();
        }

        return Ok(library);
    }

    [HttpPost("me/{courseId:int}/material-folders")]
    public async Task<IActionResult> CreateMyCourseMaterialFolder(
        int courseId,
        [FromBody] CreateCourseMaterialFolderRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var folder = await _portalCourseMaterialService.CreateFolderAsync(userId, courseId, request);
            if (folder is null)
            {
                return NotFound();
            }

            return Ok(folder);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("me/{courseId:int}/material-folders/{folderId:int}")]
    public async Task<IActionResult> UpdateMyCourseMaterialFolder(
        int courseId,
        int folderId,
        [FromBody] UpdateCourseMaterialFolderRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var folder = await _portalCourseMaterialService.UpdateFolderAsync(userId, courseId, folderId, request);
            if (folder is null)
            {
                return NotFound();
            }

            return Ok(folder);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("me/{courseId:int}/material-folders/{folderId:int}")]
    public async Task<IActionResult> DeleteMyCourseMaterialFolder(int courseId, int folderId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var attachmentUrls = await _portalCourseMaterialService.DeleteFolderAsync(userId, courseId, folderId);
        if (attachmentUrls is null)
        {
            return NotFound();
        }

        foreach (var url in attachmentUrls)
        {
            await _courseAttachmentStorageService.TryDeleteAttachmentAsync(url);
        }

        return NoContent();
    }

    [HttpPost("me/{courseId:int}/materials")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<IActionResult> UploadMyCourseMaterial(
        int courseId,
        [FromQuery] int deliveryId,
        [FromQuery] int? folderId,
        [FromQuery] string? title,
        IFormFile file)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (file.Length == 0)
        {
            return BadRequest(new { message = "Plik jest pusty." });
        }

        var material = await _portalCourseMaterialService.CreateMaterialAsync(
            userId,
            courseId,
            deliveryId,
            folderId,
            string.IsNullOrWhiteSpace(title) ? file.FileName : title);

        if (material is null)
        {
            return NotFound();
        }

        var createdMaterialId = material.Id;

        try
        {
            await using var stream = file.OpenReadStream();
            var (url, fileName) = await _courseAttachmentStorageService.SaveAttachmentAsync(
                courseId,
                "materials",
                createdMaterialId,
                stream,
                file.ContentType,
                file.FileName);

            material = await _portalCourseMaterialService.UpdateMaterialAttachmentAsync(
                userId,
                courseId,
                createdMaterialId,
                url,
                fileName);

            return Ok(material);
        }
        catch (InvalidOperationException exception)
        {
            await _portalCourseMaterialService.DeleteMaterialAsync(userId, courseId, createdMaterialId);
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPut("me/{courseId:int}/materials/{materialId:int}")]
    public async Task<IActionResult> UpdateMyCourseMaterial(
        int courseId,
        int materialId,
        [FromBody] UpdateCourseMaterialRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var material = await _portalCourseMaterialService.UpdateMaterialAsync(
                userId,
                courseId,
                materialId,
                request);
            if (material is null)
            {
                return NotFound();
            }

            return Ok(material);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpDelete("me/{courseId:int}/materials/{materialId:int}")]
    public async Task<IActionResult> DeleteMyCourseMaterial(int courseId, int materialId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var attachmentUrl = await _portalCourseMaterialService.DeleteMaterialAsync(userId, courseId, materialId);
        if (attachmentUrl is null)
        {
            return NotFound();
        }

        await _courseAttachmentStorageService.TryDeleteAttachmentAsync(attachmentUrl);
        return NoContent();
    }
}
