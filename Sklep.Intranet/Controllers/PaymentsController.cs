using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Requests.Payments;

namespace Sklep.Intranet.Controllers;

[Authorize(Roles = RoleNames.IntranetAccessRoles)]
public class PaymentsController : IntranetBaseController
{
    private readonly IPaymentService _paymentService;
    private readonly IInvoiceService _invoiceService;

    public PaymentsController(IPaymentService paymentService, IInvoiceService invoiceService)
    {
        _paymentService = paymentService;
        _invoiceService = invoiceService;
    }

    [HttpGet]
    public async Task<IActionResult> GetPaymentList([FromQuery] PaymentListQuery query)
    {
        var payments = await _paymentService.GetPaymentList(query);
        return Ok(payments);
    }

    [HttpGet("export")]
    public async Task<IActionResult> ExportPaymentList([FromQuery] PaymentListQuery query)
    {
        var payments = await _paymentService.GetPaymentExportList(query);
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

    [HttpGet("{id:int}/invoice")]
    public async Task<IActionResult> DownloadInvoice(int id)
    {
        var file = await _invoiceService.GetPdfByPaymentIdAsync(id);
        if (file is null)
        {
            return NotFound();
        }

        return File(file.Content, file.ContentType, file.FileName);
    }

    [HttpPost("{id:int}/invoice")]
    public async Task<IActionResult> IssueInvoice(int id)
    {
        try
        {
            var invoice = await _invoiceService.IssueInvoiceForPaymentAsync(id);
            if (invoice is null)
            {
                return NotFound();
            }

            var payment = await _paymentService.GetPaymentForm(id);
            return payment is null ? NotFound() : Ok(payment);
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }
}
