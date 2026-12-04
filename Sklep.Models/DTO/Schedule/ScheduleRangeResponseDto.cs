namespace Sklep.Models.DTO.Schedule;

/// <summary>
/// Wynik zapytania spotkań dla dowolnego okna czasu (np. wiele dni semestru siatki czasowej).
/// </summary>
public class ScheduleRangeResponseDto
{
    public DateTime DateFromUtc { get; set; }
    public DateTime DateToUtc { get; set; }
    public IList<ScheduleMeetingDto> Meetings { get; set; } = new List<ScheduleMeetingDto>();
    public bool Truncated { get; set; }
    public int TotalCount { get; set; }
}
