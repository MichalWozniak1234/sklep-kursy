namespace Sklep.Models.DTO.Schedule;

public class ScheduleWarningItemDto
{
    public string Kind { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public int? MeetingId { get; set; }
}
