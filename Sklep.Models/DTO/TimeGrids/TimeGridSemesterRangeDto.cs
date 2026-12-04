namespace Sklep.Models.DTO.TimeGrids;

public class TimeGridSemesterRangeDto
{
    public int Id { get; set; }
    public int TimeGridId { get; set; }
    public string TimeGridName { get; set; } = string.Empty;
    public int SemesterId { get; set; }
    public string SemesterName { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string IncludedDates { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public int Priority { get; set; }
    public bool IsActive { get; set; }
}
