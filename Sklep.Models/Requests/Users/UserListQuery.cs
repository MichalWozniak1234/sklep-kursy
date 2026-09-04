using Sklep.Models.Paging;

namespace Sklep.Models.Requests.Users;

public sealed class UserListQuery : PagedQuery
{
    /// <summary>
    /// Login, e-mail, nazwisko kupującego albo nazwa roli. Krótsze niż 3 znaki są ignorowane.
    /// </summary>
    public string? Search { get; set; }

    /// <summary>active | inactive</summary>
    public string? ActivityStatus { get; set; }

    /// <summary>confirmed | unconfirmed</summary>
    public string? EmailStatus { get; set; }

    /// <summary>yes | no</summary>
    public string? HasBuyerProfile { get; set; }

    public bool IncludeDeleted { get; set; }

    public string SortKey { get; set; } = "createDatetimeAt";

    public string SortDirection { get; set; } = "desc";
}
