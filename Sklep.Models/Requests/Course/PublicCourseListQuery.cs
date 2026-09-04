using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Course;

public sealed class PublicCourseListQuery : PagedQuery
{
    public int? CategoryId { get; set; }

    public bool? Promoted { get; set; }

    /// <summary>
    /// Tytuł przedmiotu lub nazwa kategorii. Krótsze niż 2 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
