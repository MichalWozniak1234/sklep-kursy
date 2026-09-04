using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.StudyPlans;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class StudyPlansController : IntranetBaseController
{
    private readonly IStudyPlanService _studyPlanService;

    public StudyPlansController(IStudyPlanService studyPlanService)
    {
        _studyPlanService = studyPlanService;
    }

    [HttpGet]
    public async Task<IActionResult> GetStudyPlanList([FromQuery] StudyPlanListQuery query)
    {
        var plans = await _studyPlanService.GetStudyPlanListAsync(query);
        return Ok(plans);
    }

    [HttpGet("picker")]
    public async Task<IActionResult> GetStudyPlanPickerItems()
    {
        var plans = await _studyPlanService.GetStudyPlanPickerItemsAsync();
        return Ok(plans);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetStudyPlanFormById(int id)
    {
        var plan = await _studyPlanService.GetStudyPlanFormByIdAsync(id);
        if (plan is null)
        {
            return NotFound();
        }

        return Ok(plan);
    }

    [HttpGet("{id:int}/semesters/{semesterNumber:int}/items")]
    public async Task<IActionResult> GetStudyPlanSemesterItems(int id, int semesterNumber)
    {
        var items = await _studyPlanService.GetStudyPlanSemesterItemsAsync(id, semesterNumber);
        if (items is null)
        {
            return NotFound();
        }

        return Ok(items);
    }

    [HttpGet("{id:int}/unlock-rules")]
    public async Task<IActionResult> GetStudyPlanUnlockRules(int id)
    {
        var rules = await _studyPlanService.GetStudyPlanUnlockRulesAsync(id);
        if (rules is null)
        {
            return NotFound();
        }

        return Ok(rules);
    }

    [HttpGet("{id:int}/students")]
    public async Task<IActionResult> GetStudyPlanStudents(int id, [FromQuery] StudyPlanStudentListQuery query)
    {
        var students = await _studyPlanService.GetStudyPlanStudentsAsync(id, query);
        if (students is null)
        {
            return NotFound();
        }

        return Ok(students);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStudyPlanRequest request)
    {
        try
        {
            var plan = await _studyPlanService.CreateStudyPlanAsync(request);
            return CreatedAtAction(nameof(GetStudyPlanFormById), new { id = plan.Id }, plan);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateStudyPlanRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var plan = await _studyPlanService.UpdateStudyPlanAsync(request);
            if (plan is null)
            {
                return NotFound();
            }

            return Ok(plan);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _studyPlanService.DeleteStudyPlanAsync(id);
        return NoContent();
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}/semesters/{semesterNumber:int}/items")]
    public async Task<IActionResult> UpdateSemesterItems(
        int id,
        int semesterNumber,
        [FromBody] UpdateStudyPlanSemesterItemsRequest request)
    {
        if (id != request.StudyPlanId || semesterNumber != request.SemesterNumber)
        {
            return BadRequest();
        }

        var plan = await _studyPlanService.UpdateSemesterItemsAsync(request);
        if (plan is null)
        {
            return NotFound();
        }

        return Ok(plan);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}/unlock-rules")]
    public async Task<IActionResult> UpdateUnlockRules(int id, [FromBody] UpdateStudyPlanUnlockRulesRequest request)
    {
        if (id != request.StudyPlanId)
        {
            return BadRequest();
        }

        var plan = await _studyPlanService.UpdateUnlockRulesAsync(request);
        if (plan is null)
        {
            return NotFound();
        }

        return Ok(plan);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/assign-students")]
    public async Task<IActionResult> AssignStudents(int id, [FromBody] AssignStudentsToStudyPlanRequest request)
    {
        if (id != request.StudyPlanId)
        {
            return BadRequest();
        }

        var plan = await _studyPlanService.AssignStudentsAsync(request);
        if (plan is null)
        {
            return NotFound();
        }

        return Ok(plan);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}/students/{studentProfileId:int}")]
    public async Task<IActionResult> RemoveStudent(int id, int studentProfileId)
    {
        await _studyPlanService.RemoveStudentAsync(id, studentProfileId);
        return NoContent();
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/sync-enrollments")]
    public async Task<IActionResult> SyncEnrollments(int id)
    {
        await _studyPlanService.SyncEnrollmentsAsync(id);
        return Ok();
    }
}
