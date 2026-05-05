using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.Backoffice)]
public class BuyersController : IntranetBaseController
{
    private readonly IBuyerService _buyerService;

    public BuyersController(IBuyerService buyerService)
    {
        _buyerService = buyerService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var buyers = await _buyerService.GetAllBuyers();
        return Ok(buyers);
    }

    [HttpGet("accounts/available")]
    public async Task<IActionResult> GetAvailableAccounts()
    {
        var accounts = await _buyerService.GetAvailableAccounts();
        return Ok(accounts);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var buyer = await _buyerService.GetBuyer(id);

        if (buyer is null)
        {
            return NotFound();
        }

        return Ok(buyer);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBuyerRequest request)
    {
        try
        {
            var buyer = await _buyerService.CreateBuyer(request);
            return CreatedAtAction(nameof(GetById), new { id = buyer.Id }, buyer);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateBuyerRequest request)
    {
        if (id != request.Id)
        {
            return BadRequest();
        }

        try
        {
            var buyer = await _buyerService.UpdateBuyer(request);

            if (buyer is null)
            {
                return NotFound();
            }

            return Ok(buyer);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _buyerService.DeleteBuyer(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
