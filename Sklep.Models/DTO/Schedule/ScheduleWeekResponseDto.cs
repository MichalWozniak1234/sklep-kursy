namespace Sklep.Models.DTO.Schedule;

public class ScheduleWeekResponseDto
{
    public DateTime WeekStartUtc { get; set; }
    public DateTime WeekEndUtc { get; set; }
    public IList<ScheduleMeetingDto> Meetings { get; set; } = new List<ScheduleMeetingDto>();
    public bool Truncated { get; set; }
    public int TotalCount { get; set; }
}
