using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class OrderItem : Rekord
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public Order? Order { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
    public string CourseCodeSnapshot { get; set; } = string.Empty;
    public string CourseTitleSnapshot { get; set; } = string.Empty;
    public string SemesterNameSnapshot { get; set; } = string.Empty;
    public string LecturerSnapshot { get; set; } = string.Empty;
    public string DeliveryModeSnapshot { get; set; } = string.Empty;
    public DateTime? StartDateSnapshot { get; set; }
    public DateTime? EndDateSnapshot { get; set; }
    public ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();
}
