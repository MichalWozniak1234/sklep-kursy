using Sklep.Models.DTO.Enrollments;

namespace Sklep.Models.DTO.PortalSchedule;

public sealed class PortalScheduleRangeResponseDto
{
    public int SemesterId { get; set; }
    public string SemesterName { get; set; } = string.Empty;
    public DateTime RangeStartUtc { get; set; }
    public DateTime RangeEndUtc { get; set; }
    public IList<PortalScheduleMeetingItemDto> Items { get; set; } = new List<PortalScheduleMeetingItemDto>();
}

public sealed class PortalScheduleFilterOptionDto
{
    public int Id { get; set; }
    public string Label { get; set; } = string.Empty;
    public string Meta { get; set; } = string.Empty;
}

public sealed class PortalScheduleSemestersResponseDto
{
    public IList<MyAcademicSemesterListItemDto> Semesters { get; set; } = new List<MyAcademicSemesterListItemDto>();
    public int? DefaultSemesterId { get; set; }
}
