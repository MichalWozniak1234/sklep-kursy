using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Buyers;

public sealed class BuyerAccountListQuery : PagedQuery
{
    /// <summary>
    /// Login albo e-mail. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
