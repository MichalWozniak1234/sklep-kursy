namespace Sklep.Models.DTO.Orders;

public class OrderListItemDto
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public int BuyerProfileId { get; set; }
    public string BuyerFullName { get; set; } = string.Empty;
    public string BuyerEmail { get; set; } = string.Empty;
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public string Currency { get; set; } = "PLN";
    public decimal TotalAmount { get; set; }
    public DateTime OrderedAt { get; set; }
    public int ItemCount { get; set; }
    public string PaymentProvider { get; set; } = string.Empty;
    public int PaymentStatus { get; set; }
    public string PaymentStatusLabel { get; set; } = string.Empty;
}
