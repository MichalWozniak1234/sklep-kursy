using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class SubjectDelivery : Rekord
{
    public int Id { get; set; }
    public int SubjectId { get; set; }
    public Subject? Subject { get; set; }
    public int CourseDeliveryFormId { get; set; }
    public CourseDeliveryForm? CourseDeliveryForm { get; set; }
    public int DurationMinutes { get; set; }
    public bool RequiresComputerRoom { get; set; }
    public int SortOrder { get; set; }
    public ICollection<CourseDelivery> CourseDeliveries { get; set; } = new List<CourseDelivery>();
}
