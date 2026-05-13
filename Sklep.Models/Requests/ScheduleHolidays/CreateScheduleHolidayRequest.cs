namespace Sklep.Models.Requests.ScheduleHolidays;

public class CreateScheduleHolidayRequest
{
    public DateOnly Date { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
