namespace Sklep.Models.DTO.LecturerCourses;

public class MyLecturerCourseDeliveryDto
{
    public int Id { get; set; }
    public string FormName { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int SortOrder { get; set; }
    public bool IsAssignedToCurrentLecturer { get; set; }
    public IList<MyLecturerCourseDeliveryLecturerDto> Lecturers { get; set; } =
        new List<MyLecturerCourseDeliveryLecturerDto>();
}
