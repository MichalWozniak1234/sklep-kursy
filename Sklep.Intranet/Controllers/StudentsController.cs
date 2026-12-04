using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Students;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class StudentsController : IntranetBaseController
{
    private readonly IStudentService _studentService;

    public StudentsController(IStudentService studentService)
    {
        _studentService = studentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetList([FromQuery] StudentListQuery query)
    {
        var students = await _studentService.GetStudentList(query);
        return Ok(students);
    }

    [HttpGet("picker")]
    public async Task<IActionResult> GetPickerItems([FromQuery] StudentPickerListQuery query)
    {
        var students = await _studentService.GetStudentPickerItems(query);
        return Ok(students);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetForm(int id)
    {
        var student = await _studentService.GetStudentForm(id);
        return student is null ? NotFound() : Ok(student);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStudentRequest request)
    {
        try
        {
            var student = await _studentService.CreateStudent(request);
            return CreatedAtAction(nameof(GetForm), new { id = student.Id }, student);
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
    public async Task<IActionResult> Update(int id, [FromBody] UpdateStudentRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var student = await _studentService.UpdateStudent(request);
            return student is null ? NotFound() : Ok(student);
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
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _studentService.DeleteStudent(id);
        return Ok();
    }
}
