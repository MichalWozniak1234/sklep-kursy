namespace Sklep.Models.DTO.Schedule;

public class ScheduleConflictItemDto
{
    public string Kind { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public int? MeetingIdA { get; set; }
    public int? MeetingIdB { get; set; }
}
