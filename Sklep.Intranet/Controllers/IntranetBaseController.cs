using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace Sklep.Intranet.Controllers;

[ApiController]
[Route("api/[controller]")]
public abstract class IntranetBaseController : ControllerBase
{
   // protected string? CurrentUserId => User.FindFirstValue(ClaimTypes.NameIdentifier);
}
