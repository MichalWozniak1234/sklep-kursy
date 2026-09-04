using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Orders;

public sealed class OrderCoursePickerListQuery : PagedQuery
{
    public int BuyerProfileId { get; set; }

    public int? ExcludedOrderId { get; set; }

    /// <summary>
    /// Kursy juz wybrane w innych pozycjach biezacego formularza zamowienia.
    /// </summary>
    public IList<int> ExcludedCourseIds { get; set; } = new List<int>();

    /// <summary>
    /// Kod kursu albo przedmiotu. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }
}
