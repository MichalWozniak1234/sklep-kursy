using Sklep.Models.Paging;

namespace Sklep.Models.Requests.CourseGroups;

public sealed class CourseGroupMemberPickerListQuery : PagedQuery
{
    /// <summary>
    /// Imię, nazwisko, numer albumu albo e-mail. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? CourseId { get; set; }
}
