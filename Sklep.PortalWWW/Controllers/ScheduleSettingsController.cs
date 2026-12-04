using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;

namespace Sklep.PortalWWW.Controllers;

[ApiController]
[Route("api/schedule")]
public class ScheduleSettingsController : ControllerBase
{
    private readonly IScheduleSettingsProvider _scheduleSettingsProvider;

    public ScheduleSettingsController(IScheduleSettingsProvider scheduleSettingsProvider)
    {
        _scheduleSettingsProvider = scheduleSettingsProvider;
    }

    [AllowAnonymous]
    [HttpGet("settings")]
    public async Task<IActionResult> GetSettings()
    {
        return Ok(await _scheduleSettingsProvider.GetSettingsAsync());
    }
}
