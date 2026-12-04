namespace Sklep.Models.DTO.Schedule;

public class ScheduleStandardBlockDto
{
    public int Index { get; set; }
    public int StartMinutes { get; set; }
    public int EndMinutes { get; set; }
    public string Label { get; set; } = string.Empty;
}

public class ScheduleSettingsDto
{
    public int LessonHourMinutes { get; set; }
    public int StandardBlockMinutes { get; set; }
    public IList<ScheduleStandardBlockDto> StandardBlocks { get; set; } = new List<ScheduleStandardBlockDto>();
}
