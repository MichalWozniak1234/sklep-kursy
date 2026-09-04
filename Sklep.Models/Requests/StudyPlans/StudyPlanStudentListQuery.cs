using Sklep.Models.Paging;

namespace Sklep.Models.Requests.StudyPlans;

public sealed class StudyPlanStudentListQuery : PagedQuery
{
    /// <summary>
    /// Imię, nazwisko albo numer albumu. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
