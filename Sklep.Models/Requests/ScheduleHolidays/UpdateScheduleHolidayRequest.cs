namespace Sklep.Models.Requests.ScheduleHolidays;

public class UpdateScheduleHolidayRequest
{
    public int Id { get; set; }
    public DateOnly Date { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}
