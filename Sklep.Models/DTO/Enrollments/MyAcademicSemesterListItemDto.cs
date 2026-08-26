namespace Sklep.Models.DTO.Enrollments;

public class MyAcademicSemesterListItemDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Type { get; set; }
    public int AcademicYearStart { get; set; }
    public int AcademicYearEnd { get; set; }
    public bool IsCurrent { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
}
