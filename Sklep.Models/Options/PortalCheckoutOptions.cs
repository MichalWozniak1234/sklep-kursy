namespace Sklep.Models.Options;

public class PortalCheckoutOptions
{
    public const string SectionName = "PortalCheckout";

    /// <summary>
    /// Gdy true — zamówienie z checkoutu dostaje status Paid (dev / brak bramki płatności).
    /// W produkcji ustaw false i oznaczaj opłacone po webhooku płatności.
    /// </summary>
    public bool MarkOrderAsPaidOnCheckout { get; set; }
    public string PaymentProvider { get; set; } = "demo";
    public string PaymentRedirectUrl { get; set; } = string.Empty;
    public string PaymentReturnUrl { get; set; } = "sklepkursy://payment/return";
    public string PaymentWebhookPath { get; set; } = "/api/payments/webhook/{provider}";
    public string StripeSecretKey { get; set; } = string.Empty;
    public string StripePublishableKey { get; set; } = string.Empty;
    public string StripeSuccessUrl { get; set; } = "http://localhost:5174/order-confirmation?status=success&orderNumber={ORDER_NUMBER}&session_id={CHECKOUT_SESSION_ID}";
    public string StripeCancelUrl { get; set; } = "http://localhost:5174/order-confirmation?status=cancelled&orderNumber={ORDER_NUMBER}";
}
