using Sklep.Models.Paging;

namespace Sklep.Models.Requests.StudentGroups;

public sealed class StudentGroupListQuery : PagedQuery
{
    /// <summary>
    /// Kod albo nazwa grupy. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public bool? IsActive { get; set; }

    public int? StudyPlanId { get; set; }

    /// <summary>
    /// Grupy bez tego planu (w tym niepowiązane). Do modalu powiązania.
    /// </summary>
    public int? ExcludeStudyPlanId { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
