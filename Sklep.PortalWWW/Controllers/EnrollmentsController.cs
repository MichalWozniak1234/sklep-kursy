using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.Enrollments;
using Sklep.PortalWWW.Security;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
[RequirePortalZone(PortalZoneNames.Student)]
public class EnrollmentsController : PortalBaseController
{
    private readonly IPortalMyCoursesService _portalMyCoursesService;
    private readonly IPortalStudentMeetingService _portalStudentMeetingService;
    private readonly IPortalStudentGradeService _portalStudentGradeService;
    private readonly IPortalStudentTaskService _portalStudentTaskService;
    private readonly IPortalStudyPlanService _portalStudyPlanService;
    private readonly IPortalNotificationService _portalNotificationService;
    private readonly ICourseAttachmentStorageService _courseAttachmentStorageService;
    private readonly IPortalCourseMaterialService _portalCourseMaterialService;
    private readonly IPortalCourseSyllabusService _portalCourseSyllabusService;

    public EnrollmentsController(
        IPortalMyCoursesService portalMyCoursesService,
        IPortalStudentMeetingService portalStudentMeetingService,
        IPortalStudentGradeService portalStudentGradeService,
        IPortalStudentTaskService portalStudentTaskService,
        IPortalStudyPlanService portalStudyPlanService,
        IPortalNotificationService portalNotificationService,
        ICourseAttachmentStorageService courseAttachmentStorageService,
        IPortalCourseMaterialService portalCourseMaterialService,
        IPortalCourseSyllabusService portalCourseSyllabusService)
    {
        _portalMyCoursesService = portalMyCoursesService;
        _portalStudentMeetingService = portalStudentMeetingService;
        _portalStudentGradeService = portalStudentGradeService;
        _portalStudentTaskService = portalStudentTaskService;
        _portalStudyPlanService = portalStudyPlanService;
        _portalNotificationService = portalNotificationService;
        _courseAttachmentStorageService = courseAttachmentStorageService;
        _portalCourseMaterialService = portalCourseMaterialService;
        _portalCourseSyllabusService = portalCourseSyllabusService;
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyCourses(
        [FromQuery] string? source,
        [FromQuery] int? studyPlanId,
        [FromQuery] int? programSemesterNumber,
        [FromQuery] int? academicSemesterId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var courses = await _portalMyCoursesService.GetMyCoursesForStudentUserAsync(
            userId,
            source,
            studyPlanId,
            programSemesterNumber,
            academicSemesterId);
        return Ok(courses);
    }

    [HttpGet("me/courses-context")]
    public async Task<IActionResult> GetMyCoursesContext([FromQuery] int? studyPlanId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var context = await _portalMyCoursesService.GetMyCoursesContextAsync(userId, studyPlanId);
        return Ok(context);
    }

    [HttpGet("me/courses/{courseId:int}")]
    public async Task<IActionResult> GetMyCourseDetail(int courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var course = await _portalMyCoursesService.GetMyCourseDetailForStudentUserAsync(userId, courseId);
        if (course is null)
        {
            return NotFound();
        }

        return Ok(course);
    }

    [HttpGet("me/courses/{courseId:int}/syllabus")]
    public async Task<IActionResult> GetMyCourseSyllabus(int courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var syllabus = await _portalCourseSyllabusService.GetForStudentAsync(userId, courseId);
        if (syllabus is null)
        {
            return NotFound();
        }

        return Ok(syllabus);
    }

    [HttpGet("me/courses/{courseId:int}/meetings")]
    public async Task<IActionResult> GetMyCourseMeetings(int courseId, [FromQuery] int? deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        // Access check is inside the meeting service/repository (avoid loading full course detail).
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

        // Access check is inside the meeting service/repository (avoid loading full course detail).
        var stats = await _portalStudentMeetingService.GetAttendanceStatsForStudentUserAsync(
            userId,
            courseId,
            deliveryId);
        return Ok(stats);
    }

    [HttpGet("me/courses/{courseId:int}/grades")]
    public async Task<IActionResult> GetMyCourseGrades(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var grades = await _portalStudentGradeService.GetGradesForStudentUserAsync(userId, courseId, deliveryId);
        if (grades is null)
        {
            return NotFound();
        }

        return Ok(grades);
    }

    [HttpGet("me/courses/{courseId:int}/grade-stats")]
    public async Task<IActionResult> GetMyCourseGradeStats(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        // Access check is inside the grade service/repository (avoid loading full course detail).
        var stats = await _portalStudentGradeService.GetGradeStatsForStudentUserAsync(userId, courseId, deliveryId);
        return Ok(stats);
    }

    [HttpGet("me/final-grades/plan-summary")]
    public async Task<IActionResult> GetMyFinalGradesPlanSummary([FromQuery] int studyPlanId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (studyPlanId <= 0)
        {
            return BadRequest("Parametr studyPlanId jest wymagany.");
        }

        var summary = await _portalStudentGradeService.GetFinalGradesPlanSummaryForStudentUserAsync(
            userId,
            studyPlanId);
        return Ok(summary);
    }

    [HttpGet("me/final-grades")]
    public async Task<IActionResult> GetMyFinalGrades(
        [FromQuery] int studyPlanId,
        [FromQuery] int programSemesterNumber)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        if (studyPlanId <= 0 || programSemesterNumber <= 0)
        {
            return BadRequest("Parametry studyPlanId i programSemesterNumber są wymagane.");
        }

        var grades = await _portalStudentGradeService.GetFinalGradesForStudentUserAsync(
            userId,
            studyPlanId,
            programSemesterNumber);
        return Ok(grades);
    }

    [HttpGet("me/tasks")]
    public async Task<IActionResult> GetMyTasks(
        [FromQuery] int? studyPlanId,
        [FromQuery] int? programSemesterNumber,
        [FromQuery] int? academicSemesterId,
        [FromQuery] string? tab,
        [FromQuery] int? limit,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var tasks = await _portalStudentTaskService.GetGlobalTasksForStudentUserAsync(
            userId,
            studyPlanId,
            programSemesterNumber,
            academicSemesterId,
            tab,
            limit,
            page,
            pageSize);
        return Ok(tasks);
    }

    [HttpGet("me/available-tests-count")]
    public async Task<IActionResult> GetMyAvailableTestsCount()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var count = await _portalStudentTaskService.CountAllTestsForStudentUserAsync(userId);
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

        var tests = await _portalStudentTaskService.GetAllTestsForStudentUserAsync(userId, page, pageSize);
        return Ok(tests);
    }

    [HttpGet("me/program-courses-count")]
    public async Task<IActionResult> GetMyProgramCoursesCount()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var count = await _portalMyCoursesService.CountMyProgramCoursesAsync(userId);
        return Ok(new { programCoursesCount = count });
    }

    [HttpGet("me/study-plans-count")]
    public async Task<IActionResult> GetMyStudyPlansCount()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var count = await _portalStudyPlanService.CountMyStudyPlansAsync(userId);
        return Ok(new { studyPlansCount = count });
    }

    [HttpGet("me/issued-final-grades-count")]
    public async Task<IActionResult> GetMyIssuedFinalGradesCount()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var count = await _portalStudentGradeService.CountIssuedFinalGradesForStudentUserAsync(userId);
        return Ok(new { issuedFinalGradesCount = count });
    }

    [HttpGet("me/courses/{courseId:int}/tests")]
    public async Task<IActionResult> GetMyCourseTests(int courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        // Access check is inside the task service/repository (avoid loading full course detail).
        var tests = await _portalStudentTaskService.GetTestsForStudentUserAsync(userId, courseId);
        return Ok(tests);
    }

    [HttpGet("me/courses/{courseId:int}/tests/{testId:int}")]
    public async Task<IActionResult> GetMyCourseTestDetail(int courseId, int testId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var test = await _portalStudentTaskService.GetTestDetailForStudentUserAsync(userId, courseId, testId);
        if (test is null)
        {
            return NotFound();
        }

        return Ok(test);
    }

    [HttpGet("me/courses/{courseId:int}/tasks")]
    public async Task<IActionResult> GetMyCourseTasks(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        // Access check is inside the task service/repository (avoid loading full course detail).
        var tasks = await _portalStudentTaskService.GetTasksForStudentUserAsync(userId, courseId, deliveryId);
        return Ok(tasks);
    }

    [HttpGet("me/courses/{courseId:int}/tasks/{taskId:int}")]
    public async Task<IActionResult> GetMyCourseTaskDetail(int courseId, int taskId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var task = await _portalStudentTaskService.GetTaskDetailForStudentUserAsync(userId, courseId, taskId);
        if (task is null)
        {
            return NotFound();
        }

        return Ok(task);
    }

    [HttpGet("me/courses/{courseId:int}/materials")]
    public async Task<IActionResult> GetMyCourseMaterials(int courseId, [FromQuery] int deliveryId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var library = await _portalCourseMaterialService.GetLibraryForStudentAsync(userId, courseId, deliveryId);
        if (library is null)
        {
            return NotFound();
        }

        return Ok(library);
    }

    [HttpPost("me/courses/{courseId:int}/tasks/{taskId:int}/submission")]
    public async Task<IActionResult> SubmitMyCourseTask(
        int courseId,
        int taskId,
        [FromBody] SubmitStudentCourseTaskRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        try
        {
            var task = await _portalStudentTaskService.SubmitTaskAsync(userId, courseId, taskId, request);
            if (task is null)
            {
                return NotFound();
            }

            await _portalNotificationService.NotifyTaskSubmittedAsync(courseId, taskId, userId);

            return Ok(task);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpPost("me/courses/{courseId:int}/tasks/{taskId:int}/submission/attachment")]
    [RequestSizeLimit(20 * 1024 * 1024)]
    public async Task<IActionResult> UploadMyCourseTaskSubmissionAttachment(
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

        var existingTask = await _portalStudentTaskService.GetTaskDetailForStudentUserAsync(userId, courseId, taskId);
        if (existingTask is null)
        {
            return NotFound();
        }

        try
        {
            var submissionId = await _portalStudentTaskService.GetOrCreateSubmissionIdAsync(
                userId,
                courseId,
                taskId);

            if (submissionId is null)
            {
                return NotFound();
            }

            await using var stream = file.OpenReadStream();
            var (url, fileName) = await _courseAttachmentStorageService.SaveAdditionalAttachmentAsync(
                courseId,
                "task-submissions",
                submissionId.Value,
                stream,
                file.ContentType,
                file.FileName);

            var task = await _portalStudentTaskService.AddSubmissionAttachmentAsync(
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

    [HttpGet("me/study-plans")]
    public async Task<IActionResult> GetMyStudyPlans()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var plans = await _portalStudyPlanService.GetMyStudyPlansAsync(userId);
        return Ok(plans);
    }

    [HttpGet("me/study-plans/{planId:int}")]
    public async Task<IActionResult> GetMyStudyPlanDetail(int planId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var plan = await _portalStudyPlanService.GetMyStudyPlanDetailAsync(userId, planId);
        if (plan is null)
        {
            return NotFound();
        }

        return Ok(plan);
    }

    [HttpGet("me/study-plans/{planId:int}/semesters/{semesterNumber:int}")]
    public async Task<IActionResult> GetMyStudyPlanSemester(int planId, int semesterNumber)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized();
        }

        var semester = await _portalStudyPlanService.GetMyStudyPlanSemesterAsync(userId, planId, semesterNumber);
        if (semester is null)
        {
            return NotFound();
        }

        return Ok(semester);
    }
}
