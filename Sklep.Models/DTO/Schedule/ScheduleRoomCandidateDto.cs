namespace Sklep.Models.DTO.Schedule;

public class ScheduleRoomCandidateDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public bool IsOnline { get; set; }
    public bool IsComputerRoom { get; set; }
    public bool AllowsConcurrentMeetings { get; set; }
    public int SortOrder { get; set; }
}
