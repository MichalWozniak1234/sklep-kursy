namespace Sklep.Models.Requests.Schedule;

public class UpdateScheduleStandardBlockRequest
{
    public int Id { get; set; }
    public int SortOrder { get; set; }
    public int StartMinutes { get; set; }
    public int EndMinutes { get; set; }
    public bool IsActive { get; set; } = true;
}
