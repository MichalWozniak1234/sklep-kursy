using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Subject;

public sealed class SubjectListQuery : PagedQuery
{
    /// <summary>
    /// Kod, nazwa albo kategoria. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    /// <summary>
    /// Id kategorii oddzielone przecinkami, np. 1,4,9.
    /// </summary>
    public string? CategoryIds { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
