namespace Sklep.Models.DTO.TimeGrids;

public class TimeGridEffectiveRulesDto
{
    public string AllowedDays { get; set; } = string.Empty;
    public string PreferredStartTime { get; set; } = string.Empty;
    public string PreferredEndTime { get; set; } = string.Empty;
    public string PreferredCourseDeliveryForms { get; set; } = string.Empty;
    public string AllowedCourseDeliveryForms { get; set; } = string.Empty;
    public string AudienceGroup { get; set; } = string.Empty;
    public string WeekType { get; set; } = string.Empty;
}
