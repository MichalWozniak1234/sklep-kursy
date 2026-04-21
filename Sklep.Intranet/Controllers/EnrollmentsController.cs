using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = RoleNames.Backoffice)]
public class EnrollmentsController : ControllerBase
{
    private readonly IEnrollmentService _enrollmentService;

    public EnrollmentsController(IEnrollmentService enrollmentService)
    {
        _enrollmentService = enrollmentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var enrollments = await _enrollmentService.GetAllEnrollments();
        return Ok(enrollments);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var enrollment = await _enrollmentService.GetEnrollment(id);
        if (enrollment is null)
        {
            return NotFound();
        }

        return Ok(enrollment);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateEnrollmentStatusRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            await _enrollmentService.UpdateEnrollmentStatus(request);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
