namespace Sklep.Models.DTO.Payments
{
    public class PaymentFormDto
    {
        public int Id { get; set; }
        public int? OrderId { get; set; }
        public int? StudentChargeId { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public string SourceType { get; set; } = string.Empty;
        public string BillingPeriod { get; set; } = string.Empty;
        public int? StudentProfileId { get; set; }
        public int BuyerProfileId { get; set; }
        public string BuyerFullName { get; set; } = string.Empty;
        public string BuyerEmail { get; set; } = string.Empty;
        public string Provider { get; set; } = string.Empty;
        public string ProviderPaymentId { get; set; } = string.Empty;
        public string TransactionReference { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Currency { get; set; } = string.Empty;
        public int Status { get; set; }
        public string StatusLabel { get; set; } = string.Empty;
        public DateTime? PaidAt { get; set; }
        public DateTime CreateDatetimeAt { get; set; }
        public int? InvoiceId { get; set; }
        public string InvoiceNumber { get; set; } = string.Empty;
        public int KsefStatus { get; set; }
        public string KsefStatusLabel { get; set; } = string.Empty;
    }
}
