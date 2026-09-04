using Sklep.Models.Paging;

namespace Sklep.Models.Requests.PortalSchedule;

public sealed class PortalScheduleRangeQuery : PagedQuery
{
    public int SemesterId { get; set; }

    /// <summary>
    /// my | lecturer | group | room
    /// </summary>
    public string Scope { get; set; } = "my";

    public int? LecturerId { get; set; }

    public int? StudentGroupId { get; set; }

    public int? RoomId { get; set; }
}

public sealed class PortalScheduleFilterOptionsQuery : PagedQuery
{
    public int SemesterId { get; set; }

    /// <summary>
    /// lecturers | groups | rooms
    /// </summary>
    public string Kind { get; set; } = "lecturers";

    public string? Search { get; set; }
}
