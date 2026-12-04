namespace Sklep.Models.DTO.Invoices;

public class InvoiceSummaryDto
{
    public int Id { get; set; }
    public int? OrderId { get; set; }
    public int? StudentChargeId { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public int? PaymentId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime IssuedAt { get; set; }
    public DateTime SaleDate { get; set; }
    public decimal NetAmount { get; set; }
    public decimal VatAmount { get; set; }
    public decimal GrossAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public decimal VatRate { get; set; }
    public int KsefStatus { get; set; }
    public string KsefStatusLabel { get; set; } = string.Empty;
}

public class InvoiceDocumentDto
{
    public int Id { get; set; }
    public int? OrderId { get; set; }
    public int? StudentChargeId { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public string InvoiceNumber { get; set; } = string.Empty;
    public DateTime IssuedAt { get; set; }
    public DateTime SaleDate { get; set; }
    public string SellerName { get; set; } = string.Empty;
    public string SellerNip { get; set; } = string.Empty;
    public string SellerAddress { get; set; } = string.Empty;
    public string SellerBankAccount { get; set; } = string.Empty;
    public int BuyerKind { get; set; }
    public string BuyerName { get; set; } = string.Empty;
    public string BuyerNip { get; set; } = string.Empty;
    public string BuyerAddress { get; set; } = string.Empty;
    public string BuyerEmail { get; set; } = string.Empty;
    public decimal NetAmount { get; set; }
    public decimal VatAmount { get; set; }
    public decimal GrossAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public decimal VatRate { get; set; }
    public int KsefStatus { get; set; }
    public string KsefStatusLabel { get; set; } = string.Empty;
    public IList<InvoiceDocumentLineDto> Lines { get; set; } = new List<InvoiceDocumentLineDto>();
}

public class InvoiceDocumentLineDto
{
    public string Name { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitNetAmount { get; set; }
    public decimal UnitGrossAmount { get; set; }
    public decimal LineNetAmount { get; set; }
    public decimal LineVatAmount { get; set; }
    public decimal LineGrossAmount { get; set; }
    public decimal VatRate { get; set; }
}

public class InvoiceFileDto
{
    public byte[] Content { get; set; } = [];
    public string ContentType { get; set; } = "application/pdf";
    public string FileName { get; set; } = string.Empty;
}

public class InvoiceIssueSourceDto
{
    public int? OrderId { get; set; }
    public int? StudentChargeId { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public int OrderStatus { get; set; }
    public DateTime OrderedAt { get; set; }
    public DateTime? PaidAt { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public int? PaymentId { get; set; }
    public int BuyerKind { get; set; }
    public string BuyerFirstName { get; set; } = string.Empty;
    public string BuyerMiddleName { get; set; } = string.Empty;
    public string BuyerLastName { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public string Nip { get; set; } = string.Empty;
    public string BuyerEmail { get; set; } = string.Empty;
    public string BuyerName { get; set; } = string.Empty;
    public string BuyerAddress { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Street { get; set; } = string.Empty;
    public string HouseNumber { get; set; } = string.Empty;
    public string ApartmentNumber { get; set; } = string.Empty;
    public string PostalCode { get; set; } = string.Empty;
    public IList<InvoiceIssueLineSourceDto> Lines { get; set; } = new List<InvoiceIssueLineSourceDto>();
}

public class InvoiceIssueLineSourceDto
{
    public int? OrderItemId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal LineGrossAmount { get; set; }
}

public class InvoiceCreateCommand
{
    public int? OrderId { get; set; }
    public int? StudentChargeId { get; set; }
    public int? PaymentId { get; set; }
    public int IssueYear { get; set; }
    public DateTime IssuedAt { get; set; }
    public DateTime SaleDate { get; set; }
    public string SellerName { get; set; } = string.Empty;
    public string SellerNip { get; set; } = string.Empty;
    public string SellerAddress { get; set; } = string.Empty;
    public string SellerBankAccount { get; set; } = string.Empty;
    public int BuyerKind { get; set; }
    public string BuyerName { get; set; } = string.Empty;
    public string BuyerNip { get; set; } = string.Empty;
    public string BuyerAddress { get; set; } = string.Empty;
    public string BuyerEmail { get; set; } = string.Empty;
    public decimal NetAmount { get; set; }
    public decimal VatAmount { get; set; }
    public decimal GrossAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public decimal VatRate { get; set; }
    public IList<InvoiceLineCreateCommand> Lines { get; set; } = new List<InvoiceLineCreateCommand>();
}

public class InvoiceLineCreateCommand
{
    public int? OrderItemId { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitNetAmount { get; set; }
    public decimal UnitGrossAmount { get; set; }
    public decimal LineNetAmount { get; set; }
    public decimal LineVatAmount { get; set; }
    public decimal LineGrossAmount { get; set; }
    public decimal VatRate { get; set; }
}
