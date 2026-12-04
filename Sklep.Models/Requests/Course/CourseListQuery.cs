using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Course;

public sealed class CourseListQuery : PagedQuery
{
    /// <summary>
    /// Kod kursu, przedmiot, semestr, prowadzący albo status. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? SubjectId { get; set; }

    public int? SemesterId { get; set; }

    public int? Status { get; set; }

    public bool? IsActive { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
