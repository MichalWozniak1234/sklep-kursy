namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentCourseDeliveryDto
{
    public int Id { get; set; }
    public string FormName { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int SortOrder { get; set; }
    public IList<MyEnrollmentCourseDeliveryLecturerDto> Lecturers { get; set; } =
        new List<MyEnrollmentCourseDeliveryLecturerDto>();
}
