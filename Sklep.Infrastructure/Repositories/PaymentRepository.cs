using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Payments;
using Sklep.Models.Requests.Payments;

namespace Sklep.Infrastructure.Repositories;

public class PaymentRepository : BaseRepository, IPaymentRepository
{
    private const int MaxExportRows = 10_000;

    public PaymentRepository(SklepDbContext context) : base(context) { }

    public async Task<PaymentListPageDto> GetPaymentListAsync(PaymentListQuery query)
    {
        query.Normalize();

        var filtered = ApplyPaymentListFilters(Context.Payments.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var succeededAmount = await filtered
            .Where(payment => payment.Status == PaymentStatus.Succeeded)
            .SumAsync(payment => (decimal?)payment.Amount) ?? 0m;
        var pagePayments = await ProjectPaymentList(
                ApplyPaymentListSort(filtered, query)
                    .Skip(query.Skip)
                    .Take(query.PageSize))
            .ToListAsync();

        return PaymentListPageDto.Create(
            pagePayments.Select(MapPaymentListItemDto).ToList(),
            query.Page,
            query.PageSize,
            totalCount,
            succeededAmount);
    }

    public async Task<IList<PaymentListItemDto>> GetPaymentExportListAsync(PaymentListQuery query)
    {
        query.Normalize();

        var filtered = ApplyPaymentListFilters(Context.Payments.AsNoTracking(), query);
        var payments = await ProjectPaymentList(ApplyPaymentListSort(filtered, query).Take(MaxExportRows))
            .ToListAsync();

        return payments.Select(MapPaymentListItemDto).ToList();
    }

    public async Task<PaymentFormDto?> GetPaymentFormByIdAsync(int id)
    {
        var payment = await ProjectPaymentList(Context.Payments.AsNoTracking().Where(payment => payment.Id == id))
            .FirstOrDefaultAsync();

        return payment is null ? null : MapPaymentFormDto(payment);
    }

    private static IQueryable<Payment> ApplyPaymentListFilters(IQueryable<Payment> payments, PaymentListQuery query)
    {
        if (query.Status is int status)
        {
            var paymentStatus = (PaymentStatus)status;
            payments = payments.Where(payment => payment.Status == paymentStatus);
        }

        if (query.BuyerProfileId is int buyerProfileId && buyerProfileId > 0)
        {
            payments = payments.Where(payment =>
                payment.Order != null && payment.Order.BuyerProfileId == buyerProfileId);
        }

        if (query.PaidFrom is DateTime paidFrom)
        {
            var from = paidFrom.Date;
            payments = payments.Where(payment => payment.PaidAt != null && payment.PaidAt >= from);
        }

        if (query.PaidTo is DateTime paidTo)
        {
            var toExclusive = paidTo.TimeOfDay == TimeSpan.Zero
                ? paidTo.Date.AddDays(1)
                : paidTo;
            payments = payments.Where(payment => payment.PaidAt != null && payment.PaidAt < toExclusive);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return payments;
        }

        var matchingStatuses = Enum.GetValues<PaymentStatus>()
            .Where(status => GetPaymentStatusLabel(status).StartsWith(search, StringComparison.OrdinalIgnoreCase))
            .ToArray();
        var matchesTuition = "Czesne".StartsWith(search, StringComparison.OrdinalIgnoreCase)
            || search.StartsWith("Czesne", StringComparison.OrdinalIgnoreCase);
        var matchesCourse = "Kurs".StartsWith(search, StringComparison.OrdinalIgnoreCase)
            || search.StartsWith("Kurs", StringComparison.OrdinalIgnoreCase);
        var billingYear = (int?)null;
        var billingMonth = (int?)null;
        if (search.Length >= 7
            && DateTime.TryParseExact(
                search[..7],
                "yyyy-MM",
                System.Globalization.CultureInfo.InvariantCulture,
                System.Globalization.DateTimeStyles.None,
                out var billingPeriod))
        {
            billingYear = billingPeriod.Year;
            billingMonth = billingPeriod.Month;
        }

        var tokens = search.Split(' ', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (tokens.Length >= 2)
        {
            var firstToken = tokens[0];
            var lastToken = tokens[^1];
            return payments.Where(payment =>
                (payment.Order != null && payment.Order.OrderNumber.StartsWith(search))
                || payment.Provider.StartsWith(search)
                || matchingStatuses.Contains(payment.Status)
                || (matchesTuition && payment.StudentChargeId != null)
                || (matchesCourse && payment.StudentChargeId == null)
                || (billingYear != null
                    && payment.StudentCharge != null
                    && payment.StudentCharge.BillingYear == billingYear
                    && payment.StudentCharge.BillingMonth == billingMonth)
                || (payment.Order != null && payment.Order.User != null && payment.Order.User.Email != null
                    && payment.Order.User.Email.StartsWith(search))
                || (payment.Order != null && payment.Order.BuyerProfile != null && (
                    (payment.Order.BuyerProfile.FirstName.StartsWith(firstToken)
                        && payment.Order.BuyerProfile.LastName.StartsWith(lastToken))
                    || (payment.Order.BuyerProfile.FirstName.StartsWith(lastToken)
                        && payment.Order.BuyerProfile.LastName.StartsWith(firstToken))
                    || payment.Order.BuyerProfile.ContactEmail.StartsWith(search)))
                || (payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null && (
                    (payment.StudentCharge.StudentProfile.FirstName.StartsWith(firstToken)
                        && payment.StudentCharge.StudentProfile.LastName.StartsWith(lastToken))
                    || (payment.StudentCharge.StudentProfile.FirstName.StartsWith(lastToken)
                        && payment.StudentCharge.StudentProfile.LastName.StartsWith(firstToken))
                    || payment.StudentCharge.StudentProfile.ContactEmail.StartsWith(search)))
                || (payment.Order != null && payment.Order.Invoice != null
                    && payment.Order.Invoice.InvoiceNumber.StartsWith(search))
                || (payment.StudentCharge != null && payment.StudentCharge.Invoice != null
                    && payment.StudentCharge.Invoice.InvoiceNumber.StartsWith(search)));
        }

        return payments.Where(payment =>
            (payment.Order != null && payment.Order.OrderNumber.StartsWith(search))
            || payment.Provider.StartsWith(search)
            || matchingStatuses.Contains(payment.Status)
            || (matchesTuition && payment.StudentChargeId != null)
            || (matchesCourse && payment.StudentChargeId == null)
            || (billingYear != null
                && payment.StudentCharge != null
                && payment.StudentCharge.BillingYear == billingYear
                && payment.StudentCharge.BillingMonth == billingMonth)
            || (payment.Order != null && payment.Order.User != null && payment.Order.User.Email != null
                && payment.Order.User.Email.StartsWith(search))
            || (payment.Order != null && payment.Order.BuyerProfile != null && (
                payment.Order.BuyerProfile.LastName.StartsWith(search)
                || payment.Order.BuyerProfile.FirstName.StartsWith(search)
                || payment.Order.BuyerProfile.ContactEmail.StartsWith(search)))
            || (payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null && (
                payment.StudentCharge.StudentProfile.LastName.StartsWith(search)
                || payment.StudentCharge.StudentProfile.FirstName.StartsWith(search)
                || payment.StudentCharge.StudentProfile.ContactEmail.StartsWith(search)))
            || (payment.Order != null && payment.Order.Invoice != null
                && payment.Order.Invoice.InvoiceNumber.StartsWith(search))
            || (payment.StudentCharge != null && payment.StudentCharge.Invoice != null
                && payment.StudentCharge.Invoice.InvoiceNumber.StartsWith(search)));
    }

    private static IQueryable<Payment> ApplyPaymentListSort(IQueryable<Payment> payments, PaymentListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "ordernumber" => descending
                ? payments.OrderByDescending(payment => payment.Order == null ? string.Empty : payment.Order.OrderNumber)
                : payments.OrderBy(payment => payment.Order == null ? string.Empty : payment.Order.OrderNumber),
            "buyerfullname" => descending
                ? payments
                    .OrderByDescending(payment =>
                        payment.Order != null && payment.Order.BuyerProfile != null
                            ? payment.Order.BuyerProfile.LastName
                            : payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null
                                ? payment.StudentCharge.StudentProfile.LastName
                                : string.Empty)
                    .ThenByDescending(payment =>
                        payment.Order != null && payment.Order.BuyerProfile != null
                            ? payment.Order.BuyerProfile.FirstName
                            : payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null
                                ? payment.StudentCharge.StudentProfile.FirstName
                                : string.Empty)
                : payments
                    .OrderBy(payment =>
                        payment.Order != null && payment.Order.BuyerProfile != null
                            ? payment.Order.BuyerProfile.LastName
                            : payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null
                                ? payment.StudentCharge.StudentProfile.LastName
                                : string.Empty)
                    .ThenBy(payment =>
                        payment.Order != null && payment.Order.BuyerProfile != null
                            ? payment.Order.BuyerProfile.FirstName
                            : payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null
                                ? payment.StudentCharge.StudentProfile.FirstName
                                : string.Empty),
            "provider" => descending
                ? payments.OrderByDescending(payment => payment.Provider)
                : payments.OrderBy(payment => payment.Provider),
            "statuslabel" => descending
                ? payments.OrderByDescending(payment => payment.Status)
                : payments.OrderBy(payment => payment.Status),
            "amount" => descending
                ? payments.OrderByDescending(payment => payment.Amount)
                : payments.OrderBy(payment => payment.Amount),
            "paidat" => descending
                ? payments.OrderByDescending(payment => payment.PaidAt)
                : payments.OrderBy(payment => payment.PaidAt),
            "invoicenumber" => descending
                ? payments.OrderByDescending(payment =>
                    payment.Order != null && payment.Order.Invoice != null
                        ? payment.Order.Invoice.InvoiceNumber
                        : payment.StudentCharge != null && payment.StudentCharge.Invoice != null
                            ? payment.StudentCharge.Invoice.InvoiceNumber
                            : string.Empty)
                : payments.OrderBy(payment =>
                    payment.Order != null && payment.Order.Invoice != null
                        ? payment.Order.Invoice.InvoiceNumber
                        : payment.StudentCharge != null && payment.StudentCharge.Invoice != null
                            ? payment.StudentCharge.Invoice.InvoiceNumber
                            : string.Empty),
            "sourcetype" => descending
                ? payments.OrderByDescending(payment => payment.StudentChargeId.HasValue)
                : payments.OrderBy(payment => payment.StudentChargeId.HasValue),
            "billingperiod" => descending
                ? payments
                    .OrderByDescending(payment =>
                        payment.StudentCharge == null ? 0 : payment.StudentCharge.BillingYear)
                    .ThenByDescending(payment =>
                        payment.StudentCharge == null ? 0 : payment.StudentCharge.BillingMonth)
                : payments
                    .OrderBy(payment =>
                        payment.StudentCharge == null ? 0 : payment.StudentCharge.BillingYear)
                    .ThenBy(payment =>
                        payment.StudentCharge == null ? 0 : payment.StudentCharge.BillingMonth),
            _ => descending
                ? payments.OrderByDescending(payment => payment.Id)
                : payments.OrderBy(payment => payment.Id)
        };
    }

    private static IQueryable<PaymentProjection> ProjectPaymentList(IQueryable<Payment> payments)
    {
        return payments.Select(payment => new PaymentProjection
        {
            Id = payment.Id,
            OrderId = payment.OrderId,
            StudentChargeId = payment.StudentChargeId,
            OrderNumber = payment.Order != null ? payment.Order.OrderNumber : string.Empty,
            StudentProfileId = payment.StudentCharge != null ? payment.StudentCharge.StudentProfileId : null,
            BillingYear = payment.StudentCharge != null ? payment.StudentCharge.BillingYear : null,
            BillingMonth = payment.StudentCharge != null ? payment.StudentCharge.BillingMonth : null,
            BuyerProfileId = payment.Order != null ? payment.Order.BuyerProfileId : 0,
            BuyerFirstName = payment.Order != null && payment.Order.BuyerProfile != null
                ? payment.Order.BuyerProfile.FirstName
                : payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null
                    ? payment.StudentCharge.StudentProfile.FirstName
                    : string.Empty,
            BuyerMiddleName = payment.Order != null && payment.Order.BuyerProfile != null
                ? payment.Order.BuyerProfile.MiddleName
                : payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null
                    ? payment.StudentCharge.StudentProfile.MiddleName
                    : string.Empty,
            BuyerLastName = payment.Order != null && payment.Order.BuyerProfile != null
                ? payment.Order.BuyerProfile.LastName
                : payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null
                    ? payment.StudentCharge.StudentProfile.LastName
                    : string.Empty,
            BuyerEmail = payment.Order != null && payment.Order.User != null
                ? payment.Order.User.Email ?? string.Empty
                : payment.Order != null && payment.Order.BuyerProfile != null
                    ? payment.Order.BuyerProfile.ContactEmail
                    : payment.StudentCharge != null && payment.StudentCharge.StudentProfile != null
                        ? payment.StudentCharge.StudentProfile.ContactEmail
                        : string.Empty,
            Provider = payment.Provider,
            ProviderPaymentId = payment.ProviderPaymentId,
            TransactionReference = payment.TransactionReference,
            Amount = payment.Amount,
            Currency = payment.Currency,
            Status = payment.Status,
            PaidAt = payment.PaidAt,
            CreateDatetimeAt = payment.CreateDatetimeAt,
            InvoiceId = payment.Order != null && payment.Order.Invoice != null
                ? payment.Order.Invoice.Id
                : payment.StudentCharge != null && payment.StudentCharge.Invoice != null
                    ? payment.StudentCharge.Invoice.Id
                    : null,
            InvoiceNumber = payment.Order != null && payment.Order.Invoice != null
                ? payment.Order.Invoice.InvoiceNumber
                : payment.StudentCharge != null && payment.StudentCharge.Invoice != null
                    ? payment.StudentCharge.Invoice.InvoiceNumber
                    : string.Empty,
            KsefStatus = payment.Order != null && payment.Order.Invoice != null
                ? payment.Order.Invoice.KsefStatus
                : payment.StudentCharge != null && payment.StudentCharge.Invoice != null
                    ? payment.StudentCharge.Invoice.KsefStatus
                    : KsefStatus.None
        });
    }

    private static PaymentListItemDto MapPaymentListItemDto(PaymentProjection payment)
    {
        return new PaymentListItemDto
        {
            Id = payment.Id,
            OrderId = payment.OrderId,
            StudentChargeId = payment.StudentChargeId,
            OrderNumber = payment.OrderNumber,
            SourceType = payment.StudentChargeId.HasValue ? "Czesne" : "Kurs",
            BillingPeriod = FormatBillingPeriod(payment),
            StudentProfileId = payment.StudentProfileId,
            BuyerProfileId = payment.BuyerProfileId,
            BuyerFullName = BuildBuyerFullName(payment),
            BuyerEmail = payment.BuyerEmail,
            Provider = payment.Provider,
            Amount = payment.Amount,
            Currency = payment.Currency,
            Status = (int)payment.Status,
            StatusLabel = GetPaymentStatusLabel(payment.Status),
            PaidAt = payment.PaidAt,
            InvoiceId = payment.InvoiceId,
            InvoiceNumber = payment.InvoiceNumber
        };
    }

    private static PaymentFormDto MapPaymentFormDto(PaymentProjection payment)
    {
        return new PaymentFormDto
        {
            Id = payment.Id,
            OrderId = payment.OrderId,
            StudentChargeId = payment.StudentChargeId,
            OrderNumber = payment.OrderNumber,
            SourceType = payment.StudentChargeId.HasValue ? "Czesne" : "Kurs",
            BillingPeriod = FormatBillingPeriod(payment),
            StudentProfileId = payment.StudentProfileId,
            BuyerProfileId = payment.BuyerProfileId,
            BuyerFullName = BuildBuyerFullName(payment),
            BuyerEmail = payment.BuyerEmail,
            Provider = payment.Provider,
            ProviderPaymentId = payment.ProviderPaymentId,
            TransactionReference = payment.TransactionReference,
            Amount = payment.Amount,
            Currency = payment.Currency,
            Status = (int)payment.Status,
            StatusLabel = GetPaymentStatusLabel(payment.Status),
            PaidAt = payment.PaidAt,
            CreateDatetimeAt = payment.CreateDatetimeAt,
            InvoiceId = payment.InvoiceId,
            InvoiceNumber = payment.InvoiceNumber,
            KsefStatus = (int)payment.KsefStatus,
            KsefStatusLabel = InvoiceRepository.GetKsefStatusLabel(payment.KsefStatus)
        };
    }

    private static string BuildBuyerFullName(PaymentProjection payment)
    {
        return string.Join(
            " ",
            new[] { payment.BuyerFirstName, payment.BuyerMiddleName, payment.BuyerLastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }

    private static string FormatBillingPeriod(PaymentProjection payment) =>
        payment.BillingYear.HasValue && payment.BillingMonth.HasValue
            ? $"{payment.BillingYear:D4}-{payment.BillingMonth:D2}"
            : string.Empty;

    private static string GetPaymentStatusLabel(PaymentStatus status)
    {
        return status switch
        {
            PaymentStatus.Pending => "Oczekująca",
            PaymentStatus.Succeeded => "Opłacona",
            PaymentStatus.Failed => "Nieudana",
            PaymentStatus.Refunded => "Zwrócona",
            PaymentStatus.Cancelled => "Anulowana",
            _ => "Nieznany"
        };
    }

    private sealed class PaymentProjection
    {
        public int Id { get; set; }
        public int? OrderId { get; set; }
        public int? StudentChargeId { get; set; }
        public int? StudentProfileId { get; set; }
        public int? BillingYear { get; set; }
        public int? BillingMonth { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public int BuyerProfileId { get; set; }
        public string BuyerFirstName { get; set; } = string.Empty;
        public string BuyerMiddleName { get; set; } = string.Empty;
        public string BuyerLastName { get; set; } = string.Empty;
        public string BuyerEmail { get; set; } = string.Empty;
        public string Provider { get; set; } = string.Empty;
        public string ProviderPaymentId { get; set; } = string.Empty;
        public string TransactionReference { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Currency { get; set; } = string.Empty;
        public PaymentStatus Status { get; set; }
        public DateTime? PaidAt { get; set; }
        public DateTime CreateDatetimeAt { get; set; }
        public int? InvoiceId { get; set; }
        public string InvoiceNumber { get; set; } = string.Empty;
        public KsefStatus KsefStatus { get; set; }
    }
}
