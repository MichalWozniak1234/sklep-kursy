using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.StudentBilling;
using Sklep.PortalWWW.Services;

namespace Sklep.PortalWWW.Controllers;

[Authorize]
[Route("api/student-billing")]
public class StudentBillingController : ControllerBase
{
    private readonly IStudentBillingService _billingService;
    private readonly IInvoiceService _invoiceService;
    private readonly StripeCheckoutService _stripeCheckout;
    private readonly IWebHostEnvironment _environment;

    public StudentBillingController(
        IStudentBillingService billingService,
        IInvoiceService invoiceService,
        StripeCheckoutService stripeCheckout,
        IWebHostEnvironment environment)
    {
        _billingService = billingService;
        _invoiceService = invoiceService;
        _stripeCheckout = stripeCheckout;
        _environment = environment;
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyBilling(CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        var result = await _billingService.GetMyBillingAsync(userId, cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("charges/{id:int}/checkout")]
    public async Task<IActionResult> Checkout(int id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        var charge = await _billingService.GetOwnedChargeAsync(id, userId, cancellationToken);
        if (charge is null)
        {
            return NotFound();
        }

        if (charge.Status is 1 or 3)
        {
            return Conflict(new { message = "Ta rata nie może zostać opłacona." });
        }

        var checkout = await _stripeCheckout.CreateStudentChargeCheckoutSessionAsync(charge);
        return Ok(new { checkout.SessionId, checkout.SessionUrl });
    }

    [HttpPost("discount-requests")]
    public async Task<IActionResult> SubmitDiscount(
        [FromBody] SubmitTuitionDiscountRequest request,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        try
        {
            return Ok(await _billingService.SubmitDiscountAsync(userId, request, cancellationToken));
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("invoices/{id:int}")]
    public async Task<IActionResult> DownloadInvoice(int id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        if (await _billingService.GetOwnedInvoiceIdAsync(id, userId, cancellationToken) is null)
        {
            return NotFound();
        }

        var file = await _invoiceService.GetPdfByInvoiceIdAsync(id);
        return file is null ? NotFound() : File(file.Content, file.ContentType, file.FileName);
    }

    [HttpPost("discount-requests/{id:int}/attachment")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UploadDiscountAttachment(
        int id,
        IFormFile file,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (file.Length is <= 0 or > 10 * 1024 * 1024
            || extension is not ".pdf" and not ".png" and not ".jpg" and not ".jpeg")
        {
            return BadRequest(new { message = "Dozwolony jest PDF/JPG/PNG o rozmiarze do 10 MB." });
        }

        var storedName = $"{Guid.NewGuid():N}{extension}";
        var root = GetAttachmentRoot();
        var fullPath = Path.Combine(root, storedName);
        Directory.CreateDirectory(root);
        await using (var stream = System.IO.File.Create(fullPath))
        {
            await file.CopyToAsync(stream, cancellationToken);
        }

        if (!await _billingService.SaveDiscountAttachmentAsync(
                id,
                userId,
                storedName,
                Path.GetFileName(file.FileName),
                file.ContentType,
                cancellationToken))
        {
            System.IO.File.Delete(fullPath);
            return NotFound();
        }

        return NoContent();
    }

    [HttpGet("discount-requests/{id:int}/attachment")]
    public async Task<IActionResult> DownloadDiscountAttachment(int id, CancellationToken cancellationToken)
    {
        var userId = GetUserId();
        if (userId is null)
        {
            return Unauthorized();
        }

        var attachment = await _billingService.GetDiscountAttachmentAsync(
            id,
            userId,
            false,
            cancellationToken);
        if (attachment is null)
        {
            return NotFound();
        }

        var root = GetAttachmentRoot();
        var fullPath = Path.GetFullPath(Path.Combine(root, attachment.Path));
        if (!fullPath.StartsWith(Path.GetFullPath(root), StringComparison.Ordinal)
            || !System.IO.File.Exists(fullPath))
        {
            return NotFound();
        }

        return PhysicalFile(fullPath, attachment.ContentType, attachment.FileName);
    }

    private string? GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier);

    private string GetAttachmentRoot() =>
        Environment.GetEnvironmentVariable("TUITION_DISCOUNT_UPLOAD_ROOT")
        ?? Path.GetFullPath(Path.Combine(_environment.ContentRootPath, "..", "Uploads", "TuitionDiscounts"));
}
