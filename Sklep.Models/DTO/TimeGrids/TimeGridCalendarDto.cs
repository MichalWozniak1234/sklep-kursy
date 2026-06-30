namespace Sklep.Models.DTO.TimeGrids;

public class TimeGridCalendarDto
{
    public int TimeGridId { get; set; }
    public string TimeGridName { get; set; } = string.Empty;
    public int SemesterId { get; set; }
    public string SemesterName { get; set; } = string.Empty;
    public TimeGridEffectiveRulesDto EffectiveRules { get; set; } = new();
    public IList<TimeGridCalendarColumnDto> Columns { get; set; } = new List<TimeGridCalendarColumnDto>();
    public string Message { get; set; } = string.Empty;
}
