using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Payments;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class PaymentService : BaseService, IPaymentService
    {
        public PaymentService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<PaymentDto>> GetAllPayments()
        {
            var payments = await _context.Payments
                .AsNoTracking()
                .Where(payment => !payment.IsDeleted)
                .Include(payment => payment.Order)
                    .ThenInclude(order => order!.User)
                .Include(payment => payment.Order)
                    .ThenInclude(order => order!.BuyerProfile)
                .OrderByDescending(payment => payment.PaidAt ?? payment.CreateDatetimeAt)
                .ThenByDescending(payment => payment.Id)
                .ToListAsync();

            return payments.Select(MapPaymentDto).ToList();
        }

        public async Task<PaymentDto?> GetPayment(int id)
        {
            var payment = await _context.Payments
                .AsNoTracking()
                .Where(payment => !payment.IsDeleted && payment.Id == id)
                .Include(payment => payment.Order)
                    .ThenInclude(order => order!.User)
                .Include(payment => payment.Order)
                    .ThenInclude(order => order!.BuyerProfile)
                .FirstOrDefaultAsync();

            return payment is null ? null : MapPaymentDto(payment);
        }

        private static PaymentDto MapPaymentDto(Payment payment)
        {
            return new PaymentDto
            {
                Id = payment.Id,
                OrderId = payment.OrderId,
                OrderNumber = payment.Order?.OrderNumber ?? string.Empty,
                BuyerProfileId = payment.Order?.BuyerProfileId ?? 0,
                BuyerFullName = BuildBuyerFullName(payment.Order?.BuyerProfile),
                BuyerEmail = payment.Order?.User?.Email
                    ?? payment.Order?.BuyerProfile?.ContactEmail
                    ?? string.Empty,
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

        private static string BuildBuyerFullName(BuyerProfile? buyer)
        {
            if (buyer is null)
            {
                return string.Empty;
            }

            return string.Join(
                " ",
                new[] { buyer.FirstName, buyer.MiddleName, buyer.LastName }
                    .Where(value => !string.IsNullOrWhiteSpace(value))
                    .Select(value => value.Trim()));
        }

        private static string GetPaymentStatusLabel(PaymentStatus status)
        {
            return status switch
            {
                PaymentStatus.Pending => "Oczekujaca",
                PaymentStatus.Succeeded => "Oplacona",
                PaymentStatus.Failed => "Nieudana",
                PaymentStatus.Refunded => "Zwrocona",
                PaymentStatus.Cancelled => "Anulowana",
                _ => "Nieznany"
            };
        }
    }
}
