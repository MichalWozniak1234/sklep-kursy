using Sklep.Models.Paging;

namespace Sklep.Models.Requests.CourseGroups;

public sealed class CourseGroupListQuery : PagedQuery
{
    /// <summary>
    /// Kod kursu, tytuł przedmiotu albo nazwa grupy. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? CourseId { get; set; }

    public bool? IsActive { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
