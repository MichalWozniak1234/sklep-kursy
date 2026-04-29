using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class Category : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ICollection<Subject> Subjects { get; set; } = new List<Subject>();
}
