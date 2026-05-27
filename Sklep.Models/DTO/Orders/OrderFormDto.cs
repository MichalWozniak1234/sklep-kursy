namespace Sklep.Models.DTO.Orders;

public class OrderFormDto
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public int BuyerProfileId { get; set; }
    public string BuyerFullName { get; set; } = string.Empty;
    public string BuyerEmail { get; set; } = string.Empty;
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public string Currency { get; set; } = "PLN";
    public decimal SubtotalAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public DateTime OrderedAt { get; set; }
    public DateTime? PaidAt { get; set; }
    public int PaymentCount { get; set; }
    public string PaymentProvider { get; set; } = string.Empty;
    public string PaymentSessionId { get; set; } = string.Empty;
    public int PaymentStatus { get; set; }
    public string PaymentStatusLabel { get; set; } = string.Empty;
    public IList<OrderItemFormDto> Items { get; set; } = new List<OrderItemFormDto>();
}
