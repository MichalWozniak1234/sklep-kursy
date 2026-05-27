namespace Sklep.Models.DTO.Orders;

public class CheckoutOrderDto
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty;
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "PLN";
    public string PaymentProvider { get; set; } = string.Empty;
    public string PaymentSessionId { get; set; } = string.Empty;
    public string? PaymentRedirectUrl { get; set; }
    public int PaymentStatus { get; set; }
    public string PaymentStatusLabel { get; set; } = string.Empty;
    public string PaymentReturnUrl { get; set; } = string.Empty;
    public string PaymentWebhookPath { get; set; } = string.Empty;
}
