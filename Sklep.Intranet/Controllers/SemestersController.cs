using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SemestersController : ControllerBase
{
    private readonly ISemesterService _semesterService;

    public SemestersController(ISemesterService semesterService)
    {
        _semesterService = semesterService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var semesters = await _semesterService.GetAllSemesters();
        return Ok(semesters);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var semester = await _semesterService.GetSemester(id);

        if (semester is null)
        {
            return NotFound();
        }

        return Ok(semester);
    }
}
