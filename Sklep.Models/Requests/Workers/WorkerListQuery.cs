using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Workers;

public sealed class WorkerListQuery : PagedQuery
{
    /// <summary>
    /// Imię, nazwisko, e-mail, mail uczelniany albo numer pracownika. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public string? FirstName { get; set; }

    public string? LastName { get; set; }

    public int? DepartmentId { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
