using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class PortalFunction : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public ICollection<WorkerPortalFunction> WorkerAssignments { get; set; } = new List<WorkerPortalFunction>();
}
