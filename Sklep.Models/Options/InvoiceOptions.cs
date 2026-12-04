namespace Sklep.Models.Options;

public class InvoiceOptions
{
    public const string SectionName = "Invoice";

    public string SellerName { get; set; } = string.Empty;
    public string SellerNip { get; set; } = string.Empty;
    public string SellerAddress { get; set; } = string.Empty;
    public string SellerBankAccount { get; set; } = string.Empty;
    public decimal DefaultVatRate { get; set; } = 23m;
}
