namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentGradeComponentDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal MaxPoints { get; set; }
    public int ComponentType { get; set; }
    public decimal? MyEarnedPoints { get; set; }
    public bool IsFromTask { get; set; }
}
