using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.CourseGroups;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class CourseGroupsController : IntranetBaseController
{
    private readonly ICourseGroupService _courseGroupService;

    public CourseGroupsController(ICourseGroupService courseGroupService)
    {
        _courseGroupService = courseGroupService;
    }

    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] CourseGroupListQuery query)
    {
        var groups = await _courseGroupService.GetCourseGroupList(query);
        return Ok(groups);
    }

    [HttpGet("lookup")]
    public async Task<IActionResult> GetLookupList([FromQuery] int? courseId)
    {
        var groups = await _courseGroupService.GetCourseGroupLookupList(courseId);
        return Ok(groups);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetForm(int id)
    {
        var group = await _courseGroupService.GetCourseGroupForm(id);
        if (group is null)
        {
            return NotFound();
        }

        return Ok(group);
    }

    [HttpGet("{id:int}/members")]
    public async Task<IActionResult> GetMembers(int id, [FromQuery] CourseGroupMemberListQuery query)
    {
        var members = await _courseGroupService.GetCourseGroupMembers(id, query);
        return Ok(members);
    }

    [HttpGet("{id:int}/member-picker")]
    public async Task<IActionResult> GetMemberPicker(int id, [FromQuery] CourseGroupMemberPickerListQuery query)
    {
        var members = await _courseGroupService.GetCourseGroupMemberPickerItems(id, query);
        return Ok(members);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCourseGroupRequest request)
    {
        try
        {
            var group = await _courseGroupService.CreateCourseGroup(request);
            return CreatedAtAction(nameof(GetForm), new { id = group.Id }, group);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCourseGroupRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var group = await _courseGroupService.UpdateCourseGroup(request);
            if (group is null)
            {
                return NotFound();
            }

            return Ok(group);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/members")]
    public async Task<IActionResult> AddMember(int id, [FromBody] AddCourseGroupMemberRequest request)
    {
        try
        {
            var member = await _courseGroupService.AddCourseGroupMember(id, request);
            if (member is null)
            {
                return NotFound();
            }

            return Ok(member);
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("{id:int}/members/import")]
    public async Task<IActionResult> ImportMembers(int id, [FromBody] ImportCourseGroupMembersRequest request)
    {
        try
        {
            var members = await _courseGroupService.ImportCourseGroupMembers(id, request);
            return Ok(members);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}/members/{memberId:int}")]
    public async Task<IActionResult> DeleteMember(int id, int memberId)
    {
        await _courseGroupService.DeleteCourseGroupMember(id, memberId);
        return Ok();
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _courseGroupService.DeleteCourseGroup(id);
        return Ok();
    }
}
