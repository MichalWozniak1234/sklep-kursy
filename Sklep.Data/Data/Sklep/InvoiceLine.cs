using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class InvoiceLine : Rekord
{
    public int Id { get; set; }
    public int InvoiceId { get; set; }
    public Invoice? Invoice { get; set; }
    public int? OrderItemId { get; set; }
    public OrderItem? OrderItem { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitNetAmount { get; set; }
    public decimal UnitGrossAmount { get; set; }
    public decimal LineNetAmount { get; set; }
    public decimal LineVatAmount { get; set; }
    public decimal LineGrossAmount { get; set; }
    public decimal VatRate { get; set; } = 23m;
}
