using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.StudentGroups;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class StudentGroupsController : IntranetBaseController
{
    private readonly IStudentGroupService _studentGroupService;

    public StudentGroupsController(IStudentGroupService studentGroupService)
    {
        _studentGroupService = studentGroupService;
    }

    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] StudentGroupListQuery query)
    {
        var groups = await _studentGroupService.GetStudentGroupList(query);
        return Ok(groups);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetForm(int id)
    {
        var group = await _studentGroupService.GetStudentGroupForm(id);
        if (group is null)
        {
            return NotFound();
        }

        return Ok(group);
    }

    [HttpGet("{id:int}/members")]
    public async Task<IActionResult> GetMembers(int id)
    {
        var members = await _studentGroupService.GetStudentGroupMembers(id);
        return Ok(members);
    }

    [HttpGet("{id:int}/member-picker")]
    public async Task<IActionResult> GetMemberPicker(int id, [FromQuery] StudentGroupMemberPickerListQuery query)
    {
        var members = await _studentGroupService.GetStudentGroupMemberPickerItems(id, query);
        return Ok(members);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStudentGroupRequest request)
    {
        try
        {
            var group = await _studentGroupService.CreateStudentGroup(request);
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
    public async Task<IActionResult> Update(int id, [FromBody] UpdateStudentGroupRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var group = await _studentGroupService.UpdateStudentGroup(request);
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
    public async Task<IActionResult> AddMember(int id, [FromBody] AddStudentGroupMemberRequest request)
    {
        try
        {
            var member = await _studentGroupService.AddStudentGroupMember(id, request);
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
    [HttpDelete("{id:int}/members/{memberId:int}")]
    public async Task<IActionResult> DeleteMember(int id, int memberId)
    {
        await _studentGroupService.DeleteStudentGroupMember(id, memberId);
        return Ok();
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _studentGroupService.DeleteStudentGroup(id);
        return Ok();
    }
}
