namespace Sklep.Models.DTO.ScheduleHolidays;

public class ScheduleHolidayDto
{
    public int Id { get; set; }
    public DateOnly Date { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}
