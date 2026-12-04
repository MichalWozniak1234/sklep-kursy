using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Orders;

public sealed class OrderListQuery : PagedQuery
{
    /// <summary>
    /// Numer zamówienia, imię/nazwisko kupującego albo e-mail. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? Status { get; set; }

    public int? BuyerProfileId { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
