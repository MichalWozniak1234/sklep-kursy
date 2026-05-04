using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseDeliveryForm : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal HourlyRate { get; set; }
    public ICollection<CourseDelivery> CourseDeliveries { get; set; } = new List<CourseDelivery>();
}
