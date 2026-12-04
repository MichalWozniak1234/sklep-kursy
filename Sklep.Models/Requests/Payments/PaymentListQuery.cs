using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Payments;

public sealed class PaymentListQuery : PagedQuery
{
    /// <summary>
    /// Numer zamówienia, kupujący, e-mail, provider, faktura, źródło albo okres. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? Status { get; set; }

    public int? BuyerProfileId { get; set; }

    public DateTime? PaidFrom { get; set; }

    public DateTime? PaidTo { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
