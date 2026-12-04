namespace Sklep.Models.DTO.Schedule;

public class ScheduleStandardBlockAdminDto
{
    public int Id { get; set; }
    public int SortOrder { get; set; }
    public int StartMinutes { get; set; }
    public int EndMinutes { get; set; }
    public bool IsActive { get; set; }
    public string Label { get; set; } = string.Empty;
}
