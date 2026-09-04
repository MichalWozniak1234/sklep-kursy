using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Schedule;

public sealed class ScheduleCourseListQuery : PagedQuery
{
    public int SemesterId { get; set; }

    /// <summary>
    /// Kod kursu albo tytuł przedmiotu. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? DeliveryModeId { get; set; }

    public bool OnlyMissingHours { get; set; }

    public string SortKey { get; set; } = "code";

    public string SortDirection { get; set; } = "asc";
}
