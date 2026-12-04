using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Rooms;

public sealed class RoomListQuery : PagedQuery
{
    /// <summary>
    /// Nazwa sali. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    public string SortKey { get; set; } = "id";

    public string SortDirection { get; set; } = "desc";
}
