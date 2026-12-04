using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Syllabus;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class SyllabusTemplateController : IntranetBaseController
{
    private readonly ISyllabusTemplateService _syllabusTemplateService;

    public SyllabusTemplateController(ISyllabusTemplateService syllabusTemplateService)
    {
        _syllabusTemplateService = syllabusTemplateService;
    }

    [HttpGet("sections")]
    public async Task<IActionResult> GetSections()
    {
        return Ok(await _syllabusTemplateService.GetSectionDefinitionsAsync());
    }

    [HttpGet("sections/{id:int}")]
    public async Task<IActionResult> GetSection(int id)
    {
        var item = await _syllabusTemplateService.GetSectionDefinitionAsync(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("sections")]
    public async Task<IActionResult> CreateSection([FromBody] CreateSyllabusSectionDefinitionRequest request)
    {
        try
        {
            var item = await _syllabusTemplateService.CreateSectionDefinitionAsync(request);
            return CreatedAtAction(nameof(GetSection), new { id = item.Id }, item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("sections/{id:int}")]
    public async Task<IActionResult> UpdateSection(int id, [FromBody] UpdateSyllabusSectionDefinitionRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var item = await _syllabusTemplateService.UpdateSectionDefinitionAsync(request);
            return item is null ? NotFound() : Ok(item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("sections/{id:int}")]
    public async Task<IActionResult> DeleteSection(int id)
    {
        try
        {
            await _syllabusTemplateService.DeleteSectionDefinitionAsync(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpGet("grading-scale")]
    public async Task<IActionResult> GetGradingScale()
    {
        return Ok(await _syllabusTemplateService.GetGradingScaleAsync());
    }

    [HttpGet("grading-scale/{id:int}")]
    public async Task<IActionResult> GetGradingScaleBand(int id)
    {
        var item = await _syllabusTemplateService.GetGradingScaleBandAsync(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("grading-scale")]
    public async Task<IActionResult> CreateGradingScaleBand([FromBody] CreateGradingScaleBandRequest request)
    {
        try
        {
            var item = await _syllabusTemplateService.CreateGradingScaleBandAsync(request);
            return CreatedAtAction(nameof(GetGradingScaleBand), new { id = item.Id }, item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("grading-scale/{id:int}")]
    public async Task<IActionResult> UpdateGradingScaleBand(int id, [FromBody] UpdateGradingScaleBandRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var item = await _syllabusTemplateService.UpdateGradingScaleBandAsync(request);
            return item is null ? NotFound() : Ok(item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("grading-scale/{id:int}")]
    public async Task<IActionResult> DeleteGradingScaleBand(int id)
    {
        await _syllabusTemplateService.DeleteGradingScaleBandAsync(id);
        return Ok();
    }

    [HttpGet("rules")]
    public async Task<IActionResult> GetRules()
    {
        return Ok(await _syllabusTemplateService.GetDefaultRulesAsync());
    }

    [HttpGet("rules/{id:int}")]
    public async Task<IActionResult> GetRule(int id)
    {
        var item = await _syllabusTemplateService.GetDefaultRuleAsync(id);
        return item is null ? NotFound() : Ok(item);
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPost("rules")]
    public async Task<IActionResult> CreateRule([FromBody] CreateSyllabusDefaultRuleRequest request)
    {
        try
        {
            var item = await _syllabusTemplateService.CreateDefaultRuleAsync(request);
            return CreatedAtAction(nameof(GetRule), new { id = item.Id }, item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpPut("rules/{id:int}")]
    public async Task<IActionResult> UpdateRule(int id, [FromBody] UpdateSyllabusDefaultRuleRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var item = await _syllabusTemplateService.UpdateDefaultRuleAsync(request);
            return item is null ? NotFound() : Ok(item);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [Authorize(Roles = RoleNames.Admin)]
    [HttpDelete("rules/{id:int}")]
    public async Task<IActionResult> DeleteRule(int id)
    {
        await _syllabusTemplateService.DeleteDefaultRuleAsync(id);
        return Ok();
    }
}
