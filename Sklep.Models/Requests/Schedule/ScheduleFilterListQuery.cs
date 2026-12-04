using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Schedule;

public sealed class ScheduleFilterListQuery : PagedQuery
{
    public int SemesterId { get; set; }

    /// <summary>
    /// Kod albo nazwa. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
