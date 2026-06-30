namespace Sklep.Models.DTO.Schedule;

public class ScheduleCourseDeliveryLecturerGenerationDto
{
    public int LecturerId { get; set; }
    public string LecturerFullName { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
