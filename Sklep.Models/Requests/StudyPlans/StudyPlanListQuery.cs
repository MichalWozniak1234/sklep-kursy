using Sklep.Models.Paging;

namespace Sklep.Models.Requests.StudyPlans;

public sealed class StudyPlanListQuery : PagedQuery
{
    /// <summary>
    /// Nazwa albo kod planu. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    /// <summary>
    /// 1 = Kierunek, 2 = Sklep.
    /// </summary>
    public int? Type { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
