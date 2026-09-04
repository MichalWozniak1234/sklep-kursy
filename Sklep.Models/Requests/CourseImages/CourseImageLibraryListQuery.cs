using Sklep.Models.Paging;

namespace Sklep.Models.Requests.CourseImages;

public sealed class CourseImageLibraryListQuery : PagedQuery
{
    /// <summary>
    /// Nazwa pliku albo kategoria. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? CategoryId { get; set; }

    public bool? IsActive { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
