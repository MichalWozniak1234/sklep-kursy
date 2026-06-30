namespace Sklep.Models.DTO.StudyPlans;

public class StudyPlanItemHourDto
{
    public int Id { get; set; }
    public int CourseDeliveryFormId { get; set; }
    public string CourseDeliveryFormName { get; set; } = string.Empty;
    public int Hours { get; set; }
}
