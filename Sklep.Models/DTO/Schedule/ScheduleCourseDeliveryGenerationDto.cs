namespace Sklep.Models.DTO.Schedule;

public class ScheduleCourseDeliveryGenerationDto
{
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public bool RequiresComputerRoom { get; set; }
    public IList<ScheduleCourseDeliveryLecturerGenerationDto> Lecturers { get; set; } =
        new List<ScheduleCourseDeliveryLecturerGenerationDto>();
}
