using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Workers;

public sealed class WorkerPickerListQuery : PagedQuery
{
    /// <summary>
    /// Imię, nazwisko, e-mail albo dział. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
