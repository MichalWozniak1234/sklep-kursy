using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class StudyPlanItemHour : Rekord
{
    public int Id { get; set; }
    public int StudyPlanItemId { get; set; }
    public StudyPlanItem? StudyPlanItem { get; set; }
    public int CourseDeliveryFormId { get; set; }
    public CourseDeliveryForm? CourseDeliveryForm { get; set; }
    public int Hours { get; set; }
}
