using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudentBilling;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
[Route("api/student-billing")]
public class StudentBillingController : ControllerBase
{
    private readonly IStudentBillingService _service;
    private readonly IWebHostEnvironment _environment;

    public StudentBillingController(IStudentBillingService service, IWebHostEnvironment environment)
    {
        _service = service;
        _environment = environment;
    }

    [HttpGet("study-plans/{studyPlanId:int}/rates")]
    public async Task<IActionResult> GetRates(int studyPlanId, CancellationToken cancellationToken) =>
        Ok(await _service.GetTuitionRatesAsync(studyPlanId, cancellationToken));

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("study-plans/{studyPlanId:int}/rates")]
    public async Task<IActionResult> AddRate(
        int studyPlanId,
        [FromBody] CreateTuitionRateRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            return Ok(await _service.AddTuitionRateAsync(studyPlanId, request, cancellationToken));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("students/{studentId:int}")]
    public async Task<IActionResult> GetStudent(int studentId, CancellationToken cancellationToken)
    {
        var result = await _service.GetStudentBillingAsync(studentId, cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("students/{studentId:int}/agreement")]
    public async Task<IActionResult> GetAgreement(int studentId, CancellationToken cancellationToken)
    {
        var result = await _service.GetAgreementAsync(studentId, cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("students/{studentId:int}/agreement")]
    public async Task<IActionResult> SaveAgreement(
        int studentId,
        [FromBody] SaveBillingAgreementRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            return Ok(await _service.SaveAgreementAsync(studentId, request, cancellationToken));
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("students/{studentId:int}/generate-current")]
    public async Task<IActionResult> GenerateCurrent(int studentId, CancellationToken cancellationToken)
    {
        var result = await _service.GenerateCurrentChargeAsync(studentId, DateTime.UtcNow, cancellationToken);
        return result is null ? BadRequest(new { message = "Brak aktywnej umowy lub stawki." }) : Ok(result);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("charges/{chargeId:int}/cancel")]
    public async Task<IActionResult> Cancel(int chargeId, CancellationToken cancellationToken) =>
        await _service.CancelChargeAsync(chargeId, cancellationToken) ? NoContent() : Conflict();

    [HttpGet("discount-requests")]
    public async Task<IActionResult> GetDiscounts([FromQuery] int? status, CancellationToken cancellationToken) =>
        Ok(await _service.GetDiscountQueueAsync(status, cancellationToken));

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("discount-requests/{id:int}/decision")]
    public async Task<IActionResult> Decide(
        int id,
        [FromBody] DecideTuitionDiscountRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var result = await _service.DecideDiscountAsync(
                id,
                request,
                User.FindFirstValue(ClaimTypes.NameIdentifier),
                cancellationToken);
            return result is null ? NotFound() : Ok(result);
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("discount-requests/{id:int}/attachment")]
    public async Task<IActionResult> DownloadDiscountAttachment(int id, CancellationToken cancellationToken)
    {
        var attachment = await _service.GetDiscountAttachmentAsync(id, null, true, cancellationToken);
        if (attachment is null)
        {
            return NotFound();
        }

        var root = GetAttachmentRoot();
        var fullPath = Path.GetFullPath(Path.Combine(root, attachment.Path));
        if (!fullPath.StartsWith(Path.GetFullPath(root), StringComparison.Ordinal)
            || !System.IO.File.Exists(fullPath))
        {
            return NotFound();
        }

        return PhysicalFile(fullPath, attachment.ContentType, attachment.FileName);
    }

    private string GetAttachmentRoot() =>
        Environment.GetEnvironmentVariable("TUITION_DISCOUNT_UPLOAD_ROOT")
        ?? Path.GetFullPath(Path.Combine(_environment.ContentRootPath, "..", "Uploads", "TuitionDiscounts"));
}
