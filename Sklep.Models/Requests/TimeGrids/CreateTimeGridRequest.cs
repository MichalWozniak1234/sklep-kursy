namespace Sklep.Models.Requests.TimeGrids;

public class CreateTimeGridRequest
{
    public int SemesterId { get; set; }
    public int? ParentTimeGridId { get; set; }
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
    public IList<CreateTimeGridInitialRangeRequest> Ranges { get; set; } = [];
}

public class CreateTimeGridInitialRangeRequest
{
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string IncludedDates { get; set; } = string.Empty;
    public string? ChildTimeGridName { get; set; }
    public bool IsActive { get; set; } = true;
}
