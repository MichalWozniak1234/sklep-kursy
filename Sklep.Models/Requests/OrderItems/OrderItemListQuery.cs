using Sklep.Models.Paging;

namespace Sklep.Models.Requests.OrderItems;

public sealed class OrderItemListQuery : PagedQuery
{
    /// <summary>
    /// Numer zamówienia, kod albo nazwa kursu. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public int? CourseId { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
