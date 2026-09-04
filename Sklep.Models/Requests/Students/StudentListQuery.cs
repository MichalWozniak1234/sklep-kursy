using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Students;

public sealed class StudentListQuery : PagedQuery
{
    /// <summary>
    /// Numer albumu, imię, nazwisko albo e-mail. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? StudyMode { get; set; }

    public int? Status { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
