using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class SyllabusDefaultRule : Rekord
{
    public int Id { get; set; }
    public string Text { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
