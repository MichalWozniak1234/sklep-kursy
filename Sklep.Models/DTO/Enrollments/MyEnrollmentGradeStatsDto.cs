namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentGradeStatsDto
{
    public int ComponentsCount { get; set; }
    public decimal TotalEarned { get; set; }
    public decimal TotalMax { get; set; }
    public decimal Percentage { get; set; }
    public decimal FinalGrade { get; set; }
    public int? SubjectEcts { get; set; }
}
