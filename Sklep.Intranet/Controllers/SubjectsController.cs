using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Subject;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class SubjectsController : IntranetBaseController
{
    private readonly ISubjectService _subjectService;

    public SubjectsController(ISubjectService subjectService)
    {
        _subjectService = subjectService;
    }

    [HttpGet]
    public async Task<IActionResult> GetSubjectList([FromQuery] SubjectListQuery query)
    {
        var subjects = await _subjectService.GetSubjectListAsync(query);
        return Ok(subjects);
    }

    [HttpGet("course-setup")]
    public async Task<IActionResult> GetSubjectCourseSetupItems()
    {
        var subjects = await _subjectService.GetSubjectCourseSetupItemsAsync();
        return Ok(subjects);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetSubjectFormById(int id)
    {
        var subject = await _subjectService.GetSubjectFormByIdAsync(id);

        if (subject is null)
        {
            return NotFound();
        }

        return Ok(subject);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSubjectRequest request)
    {
        try
        {
            var subject = await _subjectService.CreateSubjectAsync(request);
            return CreatedAtAction(nameof(GetSubjectFormById), new { id = subject.Id }, subject);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateSubjectRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var subject = await _subjectService.UpdateSubjectAsync(request);

            if (subject is null)
            {
                return NotFound();
            }

            return Ok(subject);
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
        try
        {
            await _subjectService.DeleteSubjectAsync(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
