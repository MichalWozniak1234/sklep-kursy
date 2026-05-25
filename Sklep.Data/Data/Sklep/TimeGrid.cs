using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class TimeGrid : Rekord
{
    public int Id { get; set; }
    public int? SemesterId { get; set; }
    public Semester? Semester { get; set; }
    public int? ParentTimeGridId { get; set; }
    public TimeGrid? ParentTimeGrid { get; set; }
    public ICollection<TimeGrid> ChildTimeGrids { get; set; } = new List<TimeGrid>();
    public ICollection<TimeGridSemesterRange> SemesterRanges { get; set; } = new List<TimeGridSemesterRange>();
    public string Name { get; set; } = string.Empty;
    public string ScopeType { get; set; } = "Base";
    public string? Description { get; set; }
    public string WeekType { get; set; } = string.Empty;
    public string AllowedDays { get; set; } = string.Empty;
    public string PreferredStartTime { get; set; } = string.Empty;
    public string PreferredEndTime { get; set; } = string.Empty;
    public string PreferredCourseDeliveryForms { get; set; } = string.Empty;
    public string AllowedCourseDeliveryForms { get; set; } = string.Empty;
    public string AudienceGroup { get; set; } = string.Empty;
    public int Priority { get; set; }
    public bool IsActive { get; set; } = true;
}
