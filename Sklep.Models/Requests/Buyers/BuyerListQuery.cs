using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Buyers;

public sealed class BuyerListQuery : PagedQuery
{
    /// <summary>
    /// Imię, nazwisko, login albo e-mail. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    /// <summary>Nowy | Aktywny | VIP</summary>
    public string? Status { get; set; }

    public string? City { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
