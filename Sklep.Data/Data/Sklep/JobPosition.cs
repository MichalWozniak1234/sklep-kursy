using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class JobPosition : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public ICollection<Worker> Workers { get; set; } = new List<Worker>();
}
