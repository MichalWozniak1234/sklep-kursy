using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class Worker : Rekord
{
    public int Id { get; set; }
    public string? UserId { get; set; }
    public User? User { get; set; }
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;
    public int DepartmentId { get; set; }
    public Department? Department { get; set; }
    public int JobPositionId { get; set; }
    public JobPosition? JobPosition { get; set; }
    public WorkerStatus Status { get; set; } = WorkerStatus.Active;
    public string EmployeeNumber { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public Lecturer? LecturerProfile { get; set; }
    public ICollection<WorkerPortalFunction> PortalFunctions { get; set; } = new List<WorkerPortalFunction>();
}
