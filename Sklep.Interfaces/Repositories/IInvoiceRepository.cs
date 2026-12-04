using Sklep.Models.DTO.Invoices;

namespace Sklep.Interfaces.Repositories;

public interface IInvoiceRepository
{
    Task<InvoiceDocumentDto?> GetDocumentByOrderIdAsync(int orderId);
    Task<InvoiceDocumentDto?> GetDocumentByOrderNumberAsync(string orderNumber, string? ownerUserId);
    Task<InvoiceDocumentDto?> GetDocumentByPaymentIdAsync(int paymentId);
    Task<InvoiceDocumentDto?> GetDocumentByInvoiceIdAsync(int invoiceId);
    Task<InvoiceSummaryDto?> GetSummaryByOrderIdAsync(int orderId);
    Task<InvoiceSummaryDto?> GetSummaryByStudentChargeIdAsync(int chargeId);
    Task<InvoiceIssueSourceDto?> GetIssueSourceForOrderAsync(int orderId);
    Task<InvoiceIssueSourceDto?> GetIssueSourceForStudentChargeAsync(int chargeId);
    Task<int?> GetOrderIdByPaymentIdAsync(int paymentId);
    Task<int?> GetStudentChargeIdByPaymentIdAsync(int paymentId);
    Task<InvoiceDocumentDto> CreateInvoiceAsync(InvoiceCreateCommand command);
}
