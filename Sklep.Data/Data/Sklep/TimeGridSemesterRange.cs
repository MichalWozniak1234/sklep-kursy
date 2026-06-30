using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class TimeGridSemesterRange : Rekord
{
    public int Id { get; set; }
    public int TimeGridId { get; set; }
    public TimeGrid? TimeGrid { get; set; }
    public int SemesterId { get; set; }
    public Semester? Semester { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string IncludedDates { get; set; } = string.Empty;
    public string? Name { get; set; }
    public int Priority { get; set; }
    public bool IsActive { get; set; } = true;
}
