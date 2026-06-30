namespace Sklep.Models.DTO.Enrollments;

public class MyEnrollmentGradesDto
{
    public int CourseId { get; set; }
    public int CourseDeliveryId { get; set; }
    public string FormName { get; set; } = string.Empty;
    public IList<MyEnrollmentGradeComponentDto> Components { get; set; } = new List<MyEnrollmentGradeComponentDto>();
    public MyEnrollmentGradeSummaryDto Summary { get; set; } = new();
}
