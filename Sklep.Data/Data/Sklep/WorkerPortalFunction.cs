using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class WorkerPortalFunction : Rekord
{
    public int Id { get; set; }
    public int WorkerId { get; set; }
    public Worker? Worker { get; set; }
    public int PortalFunctionId { get; set; }
    public PortalFunction? PortalFunction { get; set; }
}
