using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class Invoice : Rekord
{
    public int Id { get; set; }
    public int? OrderId { get; set; }
    public Order? Order { get; set; }
    public int? StudentChargeId { get; set; }
    public StudentCharge? StudentCharge { get; set; }
    public int? PaymentId { get; set; }
    public Payment? Payment { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public int IssueYear { get; set; }
    public int SequenceNumber { get; set; }
    public DateTime IssuedAt { get; set; }
    public DateTime SaleDate { get; set; }
    public string SellerName { get; set; } = string.Empty;
    public string SellerNip { get; set; } = string.Empty;
    public string SellerAddress { get; set; } = string.Empty;
    public string SellerBankAccount { get; set; } = string.Empty;
    public InvoiceBuyerKind BuyerKind { get; set; } = InvoiceBuyerKind.Person;
    public string BuyerName { get; set; } = string.Empty;
    public string BuyerNip { get; set; } = string.Empty;
    public string BuyerAddress { get; set; } = string.Empty;
    public string BuyerEmail { get; set; } = string.Empty;
    public decimal NetAmount { get; set; }
    public decimal VatAmount { get; set; }
    public decimal GrossAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public decimal VatRate { get; set; } = 23m;
    public KsefStatus KsefStatus { get; set; } = KsefStatus.None;
    public string KsefNumber { get; set; } = string.Empty;
    public string KsefReference { get; set; } = string.Empty;
    public ICollection<InvoiceLine> Lines { get; set; } = new List<InvoiceLine>();
}
