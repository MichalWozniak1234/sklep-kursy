namespace Sklep.Models.DTO.Enrollments;

public class MyProgramSemesterListItemDto
{
    public int SemesterNumber { get; set; }
    public string Label { get; set; } = string.Empty;
    public int? AcademicSemesterId { get; set; }
    public string? AcademicSemesterLabel { get; set; }
    public int AcademicYearStart { get; set; }
    public int AcademicYearEnd { get; set; }
    public int AcademicSemesterType { get; set; }
}
