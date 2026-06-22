using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class Subject : Rekord
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public Category? Category { get; set; }
    public decimal SuggestedPrice { get; set; }
    public int? Ects { get; set; }
    public ICollection<SubjectDelivery> Deliveries { get; set; } = new List<SubjectDelivery>();
    public ICollection<Course> Courses { get; set; } = new List<Course>();
}
