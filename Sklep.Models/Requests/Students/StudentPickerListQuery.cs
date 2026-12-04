using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Students;

public sealed class StudentPickerListQuery : PagedQuery
{
    /// <summary>
    /// Numer albumu, imię, nazwisko albo e-mail. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    /// <summary>
    /// Pomiń studentów już przypisanych do tego planu studiów.
    /// </summary>
    public int? ExcludeStudyPlanId { get; set; }
}
