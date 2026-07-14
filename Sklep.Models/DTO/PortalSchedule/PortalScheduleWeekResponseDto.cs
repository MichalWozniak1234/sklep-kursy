namespace Sklep.Models.DTO.PortalSchedule;

public class PortalScheduleWeekResponseDto
{
    public DateTime WeekStartUtc { get; set; }
    public DateTime WeekEndUtc { get; set; }
    public IList<PortalScheduleMeetingItemDto> Items { get; set; } = new List<PortalScheduleMeetingItemDto>();
}
