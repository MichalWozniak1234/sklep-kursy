namespace Sklep.Models.DTO.Schedule;

public class ScheduleCourseGenerationContextDto
{
    public int CourseId { get; set; }
    public string CourseCode { get; set; } = string.Empty;
    public string CourseTitle { get; set; } = string.Empty;
    public int SemesterId { get; set; }
    public DateTime CourseStartDate { get; set; }
    public DateTime CourseEndDate { get; set; }
    public int? DefaultDeliveryModeId { get; set; }
    public string DefaultDeliveryModeName { get; set; } = string.Empty;
    public IList<ScheduleCourseDeliveryGenerationDto> Deliveries { get; set; } =
        new List<ScheduleCourseDeliveryGenerationDto>();
}
