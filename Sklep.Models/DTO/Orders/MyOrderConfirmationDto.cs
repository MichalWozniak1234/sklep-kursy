namespace Sklep.Models.DTO.Orders;

public class MyOrderConfirmationDto
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public string InvoiceNumber { get; set; } = string.Empty;
    public bool CanDownloadInvoice { get; set; }
    public IList<MyOrderConfirmationItemDto> Items { get; set; } = new List<MyOrderConfirmationItemDto>();
}

public class MyOrderConfirmationItemDto
{
    public string CourseTitle { get; set; } = string.Empty;
    public string CourseCode { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal LineTotal { get; set; }
}
