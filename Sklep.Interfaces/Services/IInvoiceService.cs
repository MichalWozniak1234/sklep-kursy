using Sklep.Models.DTO.Invoices;

namespace Sklep.Interfaces.Services;

public interface IInvoiceService
{
    Task<InvoiceSummaryDto?> EnsureInvoiceForPaidOrderAsync(int orderId);
    Task<InvoiceSummaryDto?> EnsureInvoiceForPaidStudentChargeAsync(int chargeId);
    Task<InvoiceSummaryDto?> GetSummaryByOrderIdAsync(int orderId);
    Task<InvoiceFileDto?> GetPdfByOrderNumberAsync(string orderNumber, string? ownerUserId);
    Task<InvoiceFileDto?> GetPdfByPaymentIdAsync(int paymentId);
    Task<InvoiceFileDto?> GetPdfByInvoiceIdAsync(int invoiceId);
    Task<InvoiceSummaryDto?> IssueInvoiceForPaymentAsync(int paymentId);
}
