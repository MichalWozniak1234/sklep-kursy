using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class Payment : Rekord
{
    public int Id { get; set; }
    public int? OrderId { get; set; }
    public Order? Order { get; set; }
    public int? StudentChargeId { get; set; }
    public StudentCharge? StudentCharge { get; set; }
    public string Provider { get; set; } = string.Empty;
    public string ProviderPaymentId { get; set; } = string.Empty;
    public string TransactionReference { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "PLN";
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;
    public DateTime? PaidAt { get; set; }
    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();
}
