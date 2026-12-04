namespace Sklep.Models.DTO.Schedule;

public class ScheduleCourseListItemDto
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string SubjectTitle { get; set; } = string.Empty;
    public int SemesterId { get; set; }
    public string SemesterName { get; set; } = string.Empty;
    public int? DeliveryModeId { get; set; }
    public string DeliveryModeName { get; set; } = string.Empty;
    public bool HasMissingHours { get; set; }
}
