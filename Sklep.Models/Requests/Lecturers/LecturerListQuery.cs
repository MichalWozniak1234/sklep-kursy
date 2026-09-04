using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Lecturers;

public sealed class LecturerListQuery : PagedQuery
{
    /// <summary>
    /// Imię, nazwisko, e-mail, telefon albo tytuł. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public string? FirstName { get; set; }

    public string? LastName { get; set; }

    public int? LecturerTitleId { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
