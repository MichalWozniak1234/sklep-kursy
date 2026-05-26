namespace Sklep.Models.Options;

public class PortalCheckoutOptions
{
    public const string SectionName = "PortalCheckout";

    /// <summary>
    /// Gdy true — zamówienie z checkoutu dostaje status Paid (dev / brak bramki płatności).
    /// W produkcji ustaw false i oznaczaj opłacone po webhooku płatności.
    /// </summary>
    public bool MarkOrderAsPaidOnCheckout { get; set; }
}
