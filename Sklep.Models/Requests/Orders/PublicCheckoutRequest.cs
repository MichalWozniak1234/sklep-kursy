using System.ComponentModel.DataAnnotations;

namespace Sklep.Models.Requests.Orders;

public class PublicCheckoutRequest
{
    [MinLength(1)]
    public IList<int> CourseIds { get; set; } = new List<int>();

    /// <summary>
    /// Opcjonalny adres powrotu po Stripe dla klienta mobilnego (np. sklepkursy://payment/return).
    /// Pusty = domyślny powrót do Portalu WWW.
    /// </summary>
    [MaxLength(500)]
    public string? PaymentReturnUrl { get; set; }
}
