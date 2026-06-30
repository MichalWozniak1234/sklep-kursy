namespace Sklep.Models.DTO.TimeGrids;

public class TimeGridCalendarColumnDto
{
    public DateOnly Date { get; set; }
    public int DayOfWeek { get; set; }
    public string Label { get; set; } = string.Empty;
    public int RangeId { get; set; }
    public string RangeName { get; set; } = string.Empty;
}
