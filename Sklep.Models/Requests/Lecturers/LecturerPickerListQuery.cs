using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Lecturers;

public sealed class LecturerPickerListQuery : PagedQuery
{
    /// <summary>
    /// Imię, nazwisko, e-mail albo tytuł. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
