using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Payments;

namespace Sklep.Infrastructure.Repositories;

public class PaymentRepository : BaseRepository, IPaymentRepository
{
    public PaymentRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<PaymentListItemDto>> GetPaymentListAsync()
    {
        var payments = await Context.Payments
            .AsNoTracking()
            .Select(payment => new PaymentProjection
            {
                Id = payment.Id,
                OrderId = payment.OrderId,
                OrderNumber = payment.Order != null ? payment.Order.OrderNumber : string.Empty,
                BuyerProfileId = payment.Order != null ? payment.Order.BuyerProfileId : 0,
                BuyerFirstName = payment.Order != null && payment.Order.BuyerProfile != null
                    ? payment.Order.BuyerProfile.FirstName
                    : string.Empty,
                BuyerMiddleName = payment.Order != null && payment.Order.BuyerProfile != null
                    ? payment.Order.BuyerProfile.MiddleName
                    : string.Empty,
                BuyerLastName = payment.Order != null && payment.Order.BuyerProfile != null
                    ? payment.Order.BuyerProfile.LastName
                    : string.Empty,
                BuyerEmail = payment.Order != null && payment.Order.User != null
                    ? payment.Order.User.Email ?? string.Empty
                    : payment.Order != null && payment.Order.BuyerProfile != null
                        ? payment.Order.BuyerProfile.ContactEmail
                        : string.Empty,
                Provider = payment.Provider,
                Amount = payment.Amount,
                Currency = payment.Currency,
                Status = payment.Status
            })
            .ToListAsync();

        return payments.Select(MapPaymentListItemDto).ToList();
    }

    public async Task<PaymentFormDto?> GetPaymentFormByIdAsync(int id)
    {
        var payment = await Context.Payments
            .AsNoTracking()
            .Where(payment => payment.Id == id)
            .Select(payment => new PaymentProjection
            {
                Id = payment.Id,
                OrderId = payment.OrderId,
                OrderNumber = payment.Order != null ? payment.Order.OrderNumber : string.Empty,
                BuyerProfileId = payment.Order != null ? payment.Order.BuyerProfileId : 0,
                BuyerFirstName = payment.Order != null && payment.Order.BuyerProfile != null
                    ? payment.Order.BuyerProfile.FirstName
                    : string.Empty,
                BuyerMiddleName = payment.Order != null && payment.Order.BuyerProfile != null
                    ? payment.Order.BuyerProfile.MiddleName
                    : string.Empty,
                BuyerLastName = payment.Order != null && payment.Order.BuyerProfile != null
                    ? payment.Order.BuyerProfile.LastName
                    : string.Empty,
                BuyerEmail = payment.Order != null && payment.Order.User != null
                    ? payment.Order.User.Email ?? string.Empty
                    : payment.Order != null && payment.Order.BuyerProfile != null
                        ? payment.Order.BuyerProfile.ContactEmail
                        : string.Empty,
                Provider = payment.Provider,
                ProviderPaymentId = payment.ProviderPaymentId,
                TransactionReference = payment.TransactionReference,
                Amount = payment.Amount,
                Currency = payment.Currency,
                Status = payment.Status,
                PaidAt = payment.PaidAt,
                CreateDatetimeAt = payment.CreateDatetimeAt
            })
            .FirstOrDefaultAsync();

        return payment is null ? null : MapPaymentFormDto(payment);
    }

    private static PaymentListItemDto MapPaymentListItemDto(PaymentProjection payment)
    {
        return new PaymentListItemDto
        {
            Id = payment.Id,
            OrderId = payment.OrderId,
            OrderNumber = payment.OrderNumber,
            BuyerProfileId = payment.BuyerProfileId,
            BuyerFullName = BuildBuyerFullName(payment),
            BuyerEmail = payment.BuyerEmail,
            Provider = payment.Provider,
            Amount = payment.Amount,
            Currency = payment.Currency,
            Status = (int)payment.Status,
            StatusLabel = GetPaymentStatusLabel(payment.Status)
        };
    }

    private static PaymentFormDto MapPaymentFormDto(PaymentProjection payment)
    {
        return new PaymentFormDto
        {
            Id = payment.Id,
            OrderId = payment.OrderId,
            OrderNumber = payment.OrderNumber,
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
            CreateDatetimeAt = payment.CreateDatetimeAt
        };
    }

    // private static PaymentDto MapPaymentDto(Payment payment)
    // {
    //     return new PaymentDto
    //     {
    //         Id = payment.Id,
    //         OrderId = payment.OrderId,
    //         OrderNumber = payment.Order?.OrderNumber ?? string.Empty,
    //         BuyerProfileId = payment.Order?.BuyerProfileId ?? 0,
    //         BuyerFullName = BuildBuyerFullName(payment.Order?.BuyerProfile),
    //         BuyerEmail = payment.Order?.User?.Email
    //             ?? payment.Order?.BuyerProfile?.ContactEmail
    //             ?? string.Empty,
    //         Provider = payment.Provider,
    //         ProviderPaymentId = payment.ProviderPaymentId,
    //         TransactionReference = payment.TransactionReference,
    //         Amount = payment.Amount,
    //         Currency = payment.Currency,
    //         Status = (int)payment.Status,
    //         StatusLabel = GetPaymentStatusLabel(payment.Status),
    //         PaidAt = payment.PaidAt,
    //         CreateDatetimeAt = payment.CreateDatetimeAt
    //     };
    // }

    private static string BuildBuyerFullName(PaymentProjection payment)
    {
        return string.Join(
            " ",
            new[] { payment.BuyerFirstName, payment.BuyerMiddleName, payment.BuyerLastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }

    private static string GetPaymentStatusLabel(PaymentStatus status)
    {
        return status switch
        {
            PaymentStatus.Pending => "OczekujÄ…ca",
            PaymentStatus.Succeeded => "OpĹ‚acona",
            PaymentStatus.Failed => "Nieudana",
            PaymentStatus.Refunded => "ZwrĂłcona",
            PaymentStatus.Cancelled => "Anulowana",
            _ => "Nieznany"
        };
    }

    private sealed class PaymentProjection
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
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
    }
}
