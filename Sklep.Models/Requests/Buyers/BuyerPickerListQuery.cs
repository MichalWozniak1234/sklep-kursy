using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Buyers;

public sealed class BuyerPickerListQuery : PagedQuery
{
    /// <summary>
    /// Imię, nazwisko albo e-mail. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
