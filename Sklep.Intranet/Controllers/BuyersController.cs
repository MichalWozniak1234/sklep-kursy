using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Buyers;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class BuyersController : IntranetBaseController
{
    private readonly IBuyerService _buyerService;

    public BuyersController(IBuyerService buyerService)
    {
        _buyerService = buyerService;
    }

    [HttpGet]
    public async Task<IActionResult> GetBuyerList([FromQuery] BuyerListQuery query)
    {
        var buyers = await _buyerService.GetBuyerListAsync(query);
        return Ok(buyers);
    }

    [HttpGet("picker")]
    public async Task<IActionResult> GetBuyerPickerItems([FromQuery] BuyerPickerListQuery query)
    {
        var buyers = await _buyerService.GetBuyerPickerItemsAsync(query);
        return Ok(buyers);
    }

    [HttpGet("accounts/available")]
    public async Task<IActionResult> GetAvailableAccounts([FromQuery] BuyerAccountListQuery query)
    {
        var accounts = await _buyerService.GetAvailableAccounts(query);
        return Ok(accounts);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetBuyerFormById(int id)
    {
        var buyer = await _buyerService.GetBuyerFormByIdAsync(id);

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
            var buyer = await _buyerService.CreateBuyerAsync(request);
            return CreatedAtAction(nameof(GetBuyerFormById), new { id = buyer.Id }, buyer);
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
            var buyer = await _buyerService.UpdateBuyerAsync(request);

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
            await _buyerService.DeleteBuyerAsync(id);
            return Ok();
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
