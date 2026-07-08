using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class ScheduleStandardBlock : Rekord
{
    public int Id { get; set; }
    public int SortOrder { get; set; }
    public int StartMinutes { get; set; }
    public int EndMinutes { get; set; }
    public bool IsActive { get; set; } = true;
}
