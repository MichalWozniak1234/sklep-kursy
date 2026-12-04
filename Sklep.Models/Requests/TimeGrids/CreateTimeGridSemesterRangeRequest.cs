namespace Sklep.Models.Requests.TimeGrids;

public class CreateTimeGridSemesterRangeRequest
{
    public int TimeGridId { get; set; }
    public int SemesterId { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string IncludedDates { get; set; } = string.Empty;
    public string? Name { get; set; }
    public int Priority { get; set; }
    public bool IsActive { get; set; } = true;
}
