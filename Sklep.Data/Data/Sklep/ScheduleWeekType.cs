using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class ScheduleWeekType : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}
