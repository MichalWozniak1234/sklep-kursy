using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class DeliveryMode : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
}
