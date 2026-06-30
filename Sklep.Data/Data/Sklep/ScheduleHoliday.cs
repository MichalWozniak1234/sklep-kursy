using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class ScheduleHoliday : Rekord
{
    public int Id { get; set; }
    public DateOnly Date { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
