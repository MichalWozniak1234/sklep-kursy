using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Enrollments;

/// <summary>
/// Filtry listy zapisów. Wszystko poza Page/PageSize jest opcjonalne —
/// puste znaczy „nie filtruj po tym polu”. Sortowanie też idzie do SQL,
/// bo posortowanie 2,5 mln wierszy w Reactcie nie wchodzi w grę.
/// </summary>
public sealed class EnrollmentListQuery : PagedQuery
{
    /// <summary>
    /// Szukaj po nazwisku, numerze albumu, e-mailu, kodzie przedmiotu albo numerze zamówienia.
    /// Krótsze niż 3 znaki są ignorowane — inaczej SQL skanuje miliony wierszy.
    /// </summary>
    public string? Search { get; set; }

    public int? Status { get; set; }

    public int? BuyerProfileId { get; set; }

    public int? SubjectId { get; set; }

    public string? SemesterName { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
