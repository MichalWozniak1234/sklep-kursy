using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Invoices;

namespace Sklep.Infrastructure.Repositories;

public class InvoiceRepository : BaseRepository, IInvoiceRepository
{
    public InvoiceRepository(SklepDbContext context) : base(context) { }

    public async Task<InvoiceDocumentDto?> GetDocumentByOrderIdAsync(int orderId)
    {
        var invoice = await Context.Invoices
            .AsNoTracking()
            .Include(item => item.Order)
            .Include(item => item.Lines)
            .FirstOrDefaultAsync(item => item.OrderId == orderId);

        return invoice is null ? null : MapDocument(invoice);
    }

    public async Task<InvoiceDocumentDto?> GetDocumentByOrderNumberAsync(string orderNumber, string? ownerUserId)
    {
        if (string.IsNullOrWhiteSpace(orderNumber))
        {
            return null;
        }

        var normalized = orderNumber.Trim();
        var query = Context.Invoices
            .AsNoTracking()
            .Include(item => item.Order)
            .Include(item => item.Lines)
            .Where(item => item.Order != null && item.Order.OrderNumber == normalized);

        if (!string.IsNullOrWhiteSpace(ownerUserId))
        {
            query = query.Where(item => item.Order != null && item.Order.UserId == ownerUserId);
        }

        var invoice = await query.FirstOrDefaultAsync();
        return invoice is null ? null : MapDocument(invoice);
    }

    public async Task<InvoiceDocumentDto?> GetDocumentByPaymentIdAsync(int paymentId)
    {
        var invoice = await Context.Invoices
            .AsNoTracking()
            .Include(item => item.Order)
            .Include(item => item.Lines)
            .FirstOrDefaultAsync(item => item.PaymentId == paymentId);
        return invoice is null ? null : MapDocument(invoice);
    }

    public async Task<InvoiceDocumentDto?> GetDocumentByInvoiceIdAsync(int invoiceId)
    {
        var invoice = await Context.Invoices
            .AsNoTracking()
            .Include(item => item.Order)
            .Include(item => item.Lines)
            .FirstOrDefaultAsync(item => item.Id == invoiceId);
        return invoice is null ? null : MapDocument(invoice);
    }

    public async Task<int?> GetOrderIdByPaymentIdAsync(int paymentId)
    {
        return await Context.Payments
            .AsNoTracking()
            .Where(item => item.Id == paymentId)
            .Select(item => (int?)item.OrderId)
            .FirstOrDefaultAsync();
    }

    public async Task<int?> GetStudentChargeIdByPaymentIdAsync(int paymentId)
    {
        return await Context.Payments
            .AsNoTracking()
            .Where(item => item.Id == paymentId)
            .Select(item => item.StudentChargeId)
            .FirstOrDefaultAsync();
    }

    public async Task<InvoiceSummaryDto?> GetSummaryByOrderIdAsync(int orderId)
    {
        var invoice = await Context.Invoices
            .AsNoTracking()
            .Include(item => item.Order)
            .FirstOrDefaultAsync(item => item.OrderId == orderId);

        return invoice is null ? null : MapSummary(invoice);
    }

    public async Task<InvoiceSummaryDto?> GetSummaryByStudentChargeIdAsync(int chargeId)
    {
        var invoice = await Context.Invoices
            .AsNoTracking()
            .Include(item => item.Order)
            .FirstOrDefaultAsync(item => item.StudentChargeId == chargeId);
        return invoice is null ? null : MapSummary(invoice);
    }

    public async Task<InvoiceIssueSourceDto?> GetIssueSourceForOrderAsync(int orderId)
    {
        var order = await Context.Orders
            .AsNoTracking()
            .Include(item => item.BuyerProfile)
            .Include(item => item.User)
            .Include(item => item.OrderItems)
            .Include(item => item.Payments)
            .FirstOrDefaultAsync(item => item.Id == orderId);

        if (order is null)
        {
            return null;
        }

        var succeededPaymentId = order.Payments
            .Where(payment => !payment.IsDeleted && payment.Status == PaymentStatus.Succeeded)
            .OrderByDescending(payment => payment.Id)
            .Select(payment => (int?)payment.Id)
            .FirstOrDefault();

        return new InvoiceIssueSourceDto
        {
            OrderId = order.Id,
            OrderNumber = order.OrderNumber,
            OrderStatus = (int)order.Status,
            OrderedAt = order.OrderedAt,
            PaidAt = order.PaidAt,
            TotalAmount = order.TotalAmount,
            Currency = order.Currency,
            PaymentId = succeededPaymentId,
            BuyerKind = order.BuyerProfile != null ? (int)order.BuyerProfile.InvoiceBuyerKind : 0,
            BuyerFirstName = order.BuyerProfile?.FirstName ?? string.Empty,
            BuyerMiddleName = order.BuyerProfile?.MiddleName ?? string.Empty,
            BuyerLastName = order.BuyerProfile?.LastName ?? string.Empty,
            CompanyName = order.BuyerProfile?.CompanyName ?? string.Empty,
            Nip = order.BuyerProfile?.Nip ?? string.Empty,
            BuyerEmail = !string.IsNullOrWhiteSpace(order.User?.Email)
                ? order.User.Email
                : order.BuyerProfile?.ContactEmail ?? string.Empty,
            Country = order.BuyerProfile?.Country ?? string.Empty,
            City = order.BuyerProfile?.City ?? string.Empty,
            Street = order.BuyerProfile?.Street ?? string.Empty,
            HouseNumber = order.BuyerProfile?.HouseNumber ?? string.Empty,
            ApartmentNumber = order.BuyerProfile?.ApartmentNumber ?? string.Empty,
            PostalCode = order.BuyerProfile?.PostalCode ?? string.Empty,
            Lines = order.OrderItems
                .Where(item => !item.IsDeleted)
                .OrderBy(item => item.Id)
                .Select(item => new InvoiceIssueLineSourceDto
                {
                    OrderItemId = item.Id,
                    Name = string.IsNullOrWhiteSpace(item.CourseTitleSnapshot)
                        ? item.CourseCodeSnapshot
                        : item.CourseTitleSnapshot,
                    Quantity = item.Quantity,
                    LineGrossAmount = item.LineTotal
                })
                .ToList()
        };
    }

    public async Task<InvoiceIssueSourceDto?> GetIssueSourceForStudentChargeAsync(int chargeId)
    {
        var charge = await Context.StudentCharges
            .AsNoTracking()
            .Include(item => item.Agreement)
            .Include(item => item.Payments)
            .FirstOrDefaultAsync(item => item.Id == chargeId);
        if (charge?.Agreement is null)
        {
            return null;
        }

        var paymentId = charge.Payments
            .Where(item => !item.IsDeleted && item.Status == PaymentStatus.Succeeded)
            .OrderByDescending(item => item.Id)
            .Select(item => (int?)item.Id)
            .FirstOrDefault();
        return new InvoiceIssueSourceDto
        {
            StudentChargeId = charge.Id,
            OrderStatus = charge.Status == StudentChargeStatus.Paid ? 2 : 0,
            OrderedAt = charge.CreateDatetimeAt,
            PaidAt = charge.PaidAt,
            TotalAmount = charge.FinalAmount,
            Currency = charge.Currency,
            PaymentId = paymentId,
            BuyerKind = (int)charge.Agreement.PayerKind,
            BuyerName = charge.Agreement.PayerName,
            CompanyName = charge.Agreement.PayerKind == InvoiceBuyerKind.Company
                ? charge.Agreement.PayerName
                : string.Empty,
            Nip = charge.Agreement.PayerNip,
            BuyerEmail = charge.Agreement.PayerEmail,
            BuyerAddress = charge.Agreement.PayerAddress,
            Lines =
            [
                new InvoiceIssueLineSourceDto
                {
                    Name = $"Czesne za {charge.BillingMonth:D2}/{charge.BillingYear:D4}",
                    Quantity = 1,
                    LineGrossAmount = charge.FinalAmount
                }
            ]
        };
    }

    public async Task<InvoiceDocumentDto> CreateInvoiceAsync(InvoiceCreateCommand command)
    {
        var existing = command.OrderId.HasValue
            ? await GetDocumentByOrderIdAsync(command.OrderId.Value)
            : command.StudentChargeId.HasValue
                ? await GetDocumentByStudentChargeIdAsync(command.StudentChargeId.Value)
                : null;
        if (existing is not null)
        {
            return existing;
        }

        var lastSequence = await Context.Invoices
            .IgnoreQueryFilters()
            .Where(item => item.IssueYear == command.IssueYear)
            .Select(item => (int?)item.SequenceNumber)
            .MaxAsync() ?? 0;

        var sequence = lastSequence + 1;
        var invoice = new Invoice
        {
            OrderId = command.OrderId,
            StudentChargeId = command.StudentChargeId,
            PaymentId = command.PaymentId,
            InvoiceNumber = $"FV/{command.IssueYear}/{sequence:D4}",
            IssueYear = command.IssueYear,
            SequenceNumber = sequence,
            IssuedAt = command.IssuedAt,
            SaleDate = command.SaleDate,
            SellerName = command.SellerName,
            SellerNip = command.SellerNip,
            SellerAddress = command.SellerAddress,
            SellerBankAccount = command.SellerBankAccount,
            BuyerKind = (InvoiceBuyerKind)command.BuyerKind,
            BuyerName = command.BuyerName,
            BuyerNip = command.BuyerNip,
            BuyerAddress = command.BuyerAddress,
            BuyerEmail = command.BuyerEmail,
            NetAmount = command.NetAmount,
            VatAmount = command.VatAmount,
            GrossAmount = command.GrossAmount,
            Currency = command.Currency,
            VatRate = command.VatRate,
            KsefStatus = KsefStatus.None,
            Lines = command.Lines.Select(line => new InvoiceLine
            {
                OrderItemId = line.OrderItemId,
                Name = line.Name,
                Quantity = line.Quantity,
                UnitNetAmount = line.UnitNetAmount,
                UnitGrossAmount = line.UnitGrossAmount,
                LineNetAmount = line.LineNetAmount,
                LineVatAmount = line.LineVatAmount,
                LineGrossAmount = line.LineGrossAmount,
                VatRate = line.VatRate
            }).ToList()
        };

        Context.Invoices.Add(invoice);
        await Context.SaveChangesAsync();

        return (command.OrderId.HasValue
                ? await GetDocumentByOrderIdAsync(command.OrderId.Value)
                : await GetDocumentByStudentChargeIdAsync(command.StudentChargeId!.Value))
            ?? throw new InvalidOperationException("Nie udało się pobrać wystawionej faktury.");
    }

    private async Task<InvoiceDocumentDto?> GetDocumentByStudentChargeIdAsync(int chargeId)
    {
        var invoice = await Context.Invoices
            .AsNoTracking()
            .Include(item => item.Order)
            .Include(item => item.Lines)
            .FirstOrDefaultAsync(item => item.StudentChargeId == chargeId);
        return invoice is null ? null : MapDocument(invoice);
    }

    private static InvoiceSummaryDto MapSummary(Invoice invoice)
    {
        return new InvoiceSummaryDto
        {
            Id = invoice.Id,
            OrderId = invoice.OrderId,
            StudentChargeId = invoice.StudentChargeId,
            OrderNumber = invoice.Order?.OrderNumber ?? string.Empty,
            PaymentId = invoice.PaymentId,
            InvoiceNumber = invoice.InvoiceNumber,
            IssuedAt = invoice.IssuedAt,
            SaleDate = invoice.SaleDate,
            NetAmount = invoice.NetAmount,
            VatAmount = invoice.VatAmount,
            GrossAmount = invoice.GrossAmount,
            Currency = invoice.Currency,
            VatRate = invoice.VatRate,
            KsefStatus = (int)invoice.KsefStatus,
            KsefStatusLabel = GetKsefStatusLabel(invoice.KsefStatus)
        };
    }

    private static InvoiceDocumentDto MapDocument(Invoice invoice)
    {
        return new InvoiceDocumentDto
        {
            Id = invoice.Id,
            OrderId = invoice.OrderId,
            StudentChargeId = invoice.StudentChargeId,
            OrderNumber = invoice.Order?.OrderNumber ?? string.Empty,
            InvoiceNumber = invoice.InvoiceNumber,
            IssuedAt = invoice.IssuedAt,
            SaleDate = invoice.SaleDate,
            SellerName = invoice.SellerName,
            SellerNip = invoice.SellerNip,
            SellerAddress = invoice.SellerAddress,
            SellerBankAccount = invoice.SellerBankAccount,
            BuyerKind = (int)invoice.BuyerKind,
            BuyerName = invoice.BuyerName,
            BuyerNip = invoice.BuyerNip,
            BuyerAddress = invoice.BuyerAddress,
            BuyerEmail = invoice.BuyerEmail,
            NetAmount = invoice.NetAmount,
            VatAmount = invoice.VatAmount,
            GrossAmount = invoice.GrossAmount,
            Currency = invoice.Currency,
            VatRate = invoice.VatRate,
            KsefStatus = (int)invoice.KsefStatus,
            KsefStatusLabel = GetKsefStatusLabel(invoice.KsefStatus),
            Lines = invoice.Lines
                .Where(line => !line.IsDeleted)
                .OrderBy(line => line.Id)
                .Select(line => new InvoiceDocumentLineDto
                {
                    Name = line.Name,
                    Quantity = line.Quantity,
                    UnitNetAmount = line.UnitNetAmount,
                    UnitGrossAmount = line.UnitGrossAmount,
                    LineNetAmount = line.LineNetAmount,
                    LineVatAmount = line.LineVatAmount,
                    LineGrossAmount = line.LineGrossAmount,
                    VatRate = line.VatRate
                })
                .ToList()
        };
    }

    internal static string GetKsefStatusLabel(KsefStatus status)
    {
        return status switch
        {
            KsefStatus.Pending => "Oczekuje na KSeF",
            KsefStatus.Sent => "Wysłano do KSeF",
            KsefStatus.Accepted => "Zaakceptowano w KSeF",
            KsefStatus.Rejected => "Odrzucono w KSeF",
            _ => "Nie wysłano"
        };
    }
}
