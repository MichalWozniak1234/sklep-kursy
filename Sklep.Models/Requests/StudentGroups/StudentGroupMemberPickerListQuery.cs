using Sklep.Models.Paging;

namespace Sklep.Models.Requests.StudentGroups;

public sealed class StudentGroupMemberPickerListQuery : PagedQuery
{
    /// <summary>
    /// Numer albumu, imię, nazwisko albo e-mail. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
