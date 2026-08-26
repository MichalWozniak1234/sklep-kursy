using Microsoft.Extensions.Options;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Invoices;
using Sklep.Models.Options;
using Sklep.Services.Invoicing;

namespace Sklep.Services.Services;

public class InvoiceService : IInvoiceService
{
    private const int OrderStatusPaid = 2;
    private const int OrderStatusCompleted = 5;
    private const int BuyerKindCompany = 1;

    private readonly IInvoiceRepository _invoiceRepository;
    private readonly InvoiceOptions _options;

    public InvoiceService(
        IInvoiceRepository invoiceRepository,
        IOptions<InvoiceOptions> options)
    {
        _invoiceRepository = invoiceRepository;
        _options = options.Value;
    }

    public async Task<InvoiceSummaryDto?> EnsureInvoiceForPaidOrderAsync(int orderId)
    {
        var existing = await _invoiceRepository.GetSummaryByOrderIdAsync(orderId);
        if (existing is not null)
        {
            return existing;
        }

        var source = await _invoiceRepository.GetIssueSourceForOrderAsync(orderId);
        if (source is null)
        {
            return null;
        }

        if (source.OrderStatus is not OrderStatusPaid and not OrderStatusCompleted)
        {
            return null;
        }

        ValidateSeller();
        ValidateBuyer(source);

        var vatRate = _options.DefaultVatRate;
        var lineAmounts = VatCalculator.SplitGrossLines(
            source.Lines.Select(line => line.LineGrossAmount).ToList(),
            vatRate);

        var lines = new List<InvoiceLineCreateCommand>();
        for (var index = 0; index < source.Lines.Count; index++)
        {
            var sourceLine = source.Lines[index];
            var amounts = lineAmounts[index];
            var quantity = Math.Max(sourceLine.Quantity, 1);
            lines.Add(new InvoiceLineCreateCommand
            {
                OrderItemId = sourceLine.OrderItemId,
                Name = string.IsNullOrWhiteSpace(sourceLine.Name) ? "Kurs" : sourceLine.Name.Trim(),
                Quantity = quantity,
                UnitNetAmount = VatCalculator.RoundMoney(amounts.Net / quantity),
                UnitGrossAmount = VatCalculator.RoundMoney(amounts.Gross / quantity),
                LineNetAmount = amounts.Net,
                LineVatAmount = amounts.Vat,
                LineGrossAmount = amounts.Gross,
                VatRate = vatRate
            });
        }

        var issuedAt = DateTime.UtcNow;
        var saleDate = source.PaidAt ?? source.OrderedAt;
        var issueYear = GetIssueYear(issuedAt);

        var document = await _invoiceRepository.CreateInvoiceAsync(new InvoiceCreateCommand
        {
            OrderId = source.OrderId,
            PaymentId = source.PaymentId,
            IssueYear = issueYear,
            IssuedAt = issuedAt,
            SaleDate = saleDate,
            SellerName = _options.SellerName.Trim(),
            SellerNip = NormalizeNip(_options.SellerNip),
            SellerAddress = _options.SellerAddress.Trim(),
            SellerBankAccount = _options.SellerBankAccount.Trim(),
            BuyerKind = source.BuyerKind,
            BuyerName = BuildBuyerName(source),
            BuyerNip = NormalizeNip(source.Nip),
            BuyerAddress = BuildBuyerAddress(source),
            BuyerEmail = source.BuyerEmail.Trim(),
            NetAmount = lines.Sum(line => line.LineNetAmount),
            VatAmount = lines.Sum(line => line.LineVatAmount),
            GrossAmount = lines.Sum(line => line.LineGrossAmount),
            Currency = string.IsNullOrWhiteSpace(source.Currency) ? "PLN" : source.Currency,
            VatRate = vatRate,
            Lines = lines
        });

        return new InvoiceSummaryDto
        {
            Id = document.Id,
            OrderId = document.OrderId,
            StudentChargeId = document.StudentChargeId,
            OrderNumber = document.OrderNumber,
            PaymentId = source.PaymentId,
            InvoiceNumber = document.InvoiceNumber,
            IssuedAt = document.IssuedAt,
            SaleDate = document.SaleDate,
            NetAmount = document.NetAmount,
            VatAmount = document.VatAmount,
            GrossAmount = document.GrossAmount,
            Currency = document.Currency,
            VatRate = document.VatRate,
            KsefStatus = document.KsefStatus,
            KsefStatusLabel = document.KsefStatusLabel
        };
    }

    public async Task<InvoiceSummaryDto?> EnsureInvoiceForPaidStudentChargeAsync(int chargeId)
    {
        var existing = await _invoiceRepository.GetSummaryByStudentChargeIdAsync(chargeId);
        if (existing is not null)
        {
            return existing;
        }

        var source = await _invoiceRepository.GetIssueSourceForStudentChargeAsync(chargeId);
        if (source is null || source.OrderStatus != OrderStatusPaid)
        {
            return null;
        }

        ValidateSeller();
        ValidateBuyer(source);
        var vatRate = _options.DefaultVatRate;
        var amounts = VatCalculator.SplitGrossLines(
            source.Lines.Select(item => item.LineGrossAmount).ToList(),
            vatRate);
        var lines = source.Lines.Select((line, index) => new InvoiceLineCreateCommand
        {
            OrderItemId = line.OrderItemId,
            Name = line.Name,
            Quantity = Math.Max(line.Quantity, 1),
            UnitNetAmount = amounts[index].Net,
            UnitGrossAmount = amounts[index].Gross,
            LineNetAmount = amounts[index].Net,
            LineVatAmount = amounts[index].Vat,
            LineGrossAmount = amounts[index].Gross,
            VatRate = vatRate
        }).ToList();
        var issuedAt = DateTime.UtcNow;
        var document = await _invoiceRepository.CreateInvoiceAsync(new InvoiceCreateCommand
        {
            StudentChargeId = chargeId,
            PaymentId = source.PaymentId,
            IssueYear = GetIssueYear(issuedAt),
            IssuedAt = issuedAt,
            SaleDate = source.PaidAt ?? issuedAt,
            SellerName = _options.SellerName.Trim(),
            SellerNip = NormalizeNip(_options.SellerNip),
            SellerAddress = _options.SellerAddress.Trim(),
            SellerBankAccount = _options.SellerBankAccount.Trim(),
            BuyerKind = source.BuyerKind,
            BuyerName = BuildBuyerName(source),
            BuyerNip = NormalizeNip(source.Nip),
            BuyerAddress = BuildBuyerAddress(source),
            BuyerEmail = source.BuyerEmail.Trim(),
            NetAmount = lines.Sum(item => item.LineNetAmount),
            VatAmount = lines.Sum(item => item.LineVatAmount),
            GrossAmount = lines.Sum(item => item.LineGrossAmount),
            Currency = source.Currency,
            VatRate = vatRate,
            Lines = lines
        });
        return new InvoiceSummaryDto
        {
            Id = document.Id,
            StudentChargeId = chargeId,
            PaymentId = source.PaymentId,
            InvoiceNumber = document.InvoiceNumber,
            IssuedAt = document.IssuedAt,
            SaleDate = document.SaleDate,
            NetAmount = document.NetAmount,
            VatAmount = document.VatAmount,
            GrossAmount = document.GrossAmount,
            Currency = document.Currency,
            VatRate = document.VatRate,
            KsefStatus = document.KsefStatus,
            KsefStatusLabel = document.KsefStatusLabel
        };
    }

    public Task<InvoiceSummaryDto?> GetSummaryByOrderIdAsync(int orderId)
    {
        return _invoiceRepository.GetSummaryByOrderIdAsync(orderId);
    }

    public async Task<InvoiceFileDto?> GetPdfByOrderNumberAsync(string orderNumber, string? ownerUserId)
    {
        var document = await _invoiceRepository.GetDocumentByOrderNumberAsync(orderNumber, ownerUserId);
        return document is null ? null : ToPdf(document);
    }

    public async Task<InvoiceFileDto?> GetPdfByPaymentIdAsync(int paymentId)
    {
        var document = await _invoiceRepository.GetDocumentByPaymentIdAsync(paymentId);
        return document is null ? null : ToPdf(document);
    }

    public async Task<InvoiceFileDto?> GetPdfByInvoiceIdAsync(int invoiceId)
    {
        var document = await _invoiceRepository.GetDocumentByInvoiceIdAsync(invoiceId);
        return document is null ? null : ToPdf(document);
    }

    public async Task<InvoiceSummaryDto?> IssueInvoiceForPaymentAsync(int paymentId)
    {
        var orderId = await _invoiceRepository.GetOrderIdByPaymentIdAsync(paymentId);
        if (orderId is null)
        {
            var chargeId = await _invoiceRepository.GetStudentChargeIdByPaymentIdAsync(paymentId);
            return chargeId is null
                ? null
                : await EnsureInvoiceForPaidStudentChargeAsync(chargeId.Value);
        }

        return await EnsureInvoiceForPaidOrderAsync(orderId.Value);
    }

    private void ValidateSeller()
    {
        if (string.IsNullOrWhiteSpace(_options.SellerName) || string.IsNullOrWhiteSpace(_options.SellerNip))
        {
            throw new InvalidOperationException("Uzupełnij dane sprzedawcy w konfiguracji faktur (nazwa i NIP).");
        }
    }

    private static void ValidateBuyer(InvoiceIssueSourceDto source)
    {
        if (source.BuyerKind != BuyerKindCompany)
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(source.CompanyName) || string.IsNullOrWhiteSpace(NormalizeNip(source.Nip)))
        {
            throw new InvalidOperationException("Uzupełnij nazwę firmy i NIP na profilu kupującego przed wystawieniem faktury.");
        }
    }

    private static string BuildBuyerName(InvoiceIssueSourceDto source)
    {
        if (!string.IsNullOrWhiteSpace(source.BuyerName))
        {
            return source.BuyerName.Trim();
        }

        if (source.BuyerKind == BuyerKindCompany && !string.IsNullOrWhiteSpace(source.CompanyName))
        {
            return source.CompanyName.Trim();
        }

        return string.Join(
            " ",
            new[] { source.BuyerFirstName, source.BuyerMiddleName, source.BuyerLastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }

    private static string BuildBuyerAddress(InvoiceIssueSourceDto source)
    {
        if (!string.IsNullOrWhiteSpace(source.BuyerAddress))
        {
            return source.BuyerAddress.Trim();
        }

        var house = source.HouseNumber.Trim();
        if (!string.IsNullOrWhiteSpace(source.ApartmentNumber))
        {
            house = string.IsNullOrWhiteSpace(house)
                ? source.ApartmentNumber.Trim()
                : $"{house}/{source.ApartmentNumber.Trim()}";
        }

        var streetLine = string.Join(" ", new[] { source.Street.Trim(), house }.Where(value => !string.IsNullOrWhiteSpace(value)));
        var cityLine = string.Join(" ", new[] { source.PostalCode.Trim(), source.City.Trim() }.Where(value => !string.IsNullOrWhiteSpace(value)));
        return string.Join("\n", new[] { streetLine, cityLine, source.Country.Trim() }.Where(value => !string.IsNullOrWhiteSpace(value)));
    }

    private static string NormalizeNip(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return string.Empty;
        }

        return new string(value.Where(char.IsDigit).ToArray());
    }

    private static int GetIssueYear(DateTime utcNow)
    {
        try
        {
            var timeZone = TimeZoneInfo.FindSystemTimeZoneById(
                OperatingSystem.IsWindows() ? "Central European Standard Time" : "Europe/Warsaw");
            return TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utcNow, DateTimeKind.Utc), timeZone).Year;
        }
        catch (TimeZoneNotFoundException)
        {
            return utcNow.Year;
        }
    }

    private static InvoiceFileDto ToPdf(InvoiceDocumentDto document)
    {
        var safeNumber = document.InvoiceNumber.Replace('/', '-');
        return new InvoiceFileDto
        {
            Content = InvoicePdfRenderer.Render(document),
            ContentType = "application/pdf",
            FileName = $"Faktura-{safeNumber}.pdf"
        };
    }
}
