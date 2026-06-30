namespace Sklep.Models.DTO.TimeGrids;

public class TimeGridDto
{
    public int Id { get; set; }
    public int? SemesterId { get; set; }
    public string SemesterName { get; set; } = string.Empty;
    public int? ParentTimeGridId { get; set; }
    public string ParentTimeGridName { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string ScopeType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string WeekType { get; set; } = string.Empty;
    public string AllowedDays { get; set; } = string.Empty;
    public string PreferredStartTime { get; set; } = string.Empty;
    public string PreferredEndTime { get; set; } = string.Empty;
    public string PreferredCourseDeliveryForms { get; set; } = string.Empty;
    public string AllowedCourseDeliveryForms { get; set; } = string.Empty;
    public string AudienceGroup { get; set; } = string.Empty;
    public int Priority { get; set; }
    public bool IsActive { get; set; }
}
