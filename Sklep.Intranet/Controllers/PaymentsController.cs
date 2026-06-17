using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class PaymentsController : IntranetBaseController
{
    private readonly IPaymentService _paymentService;

    public PaymentsController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetPaymentList()
    {
        var payments = await _paymentService.GetPaymentList();
        return Ok(payments);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetPaymentForm(int id)
    {
        var payment = await _paymentService.GetPaymentForm(id);
        if (payment is null)
        {
            return NotFound();
        }

        return Ok(payment);
    }
}
