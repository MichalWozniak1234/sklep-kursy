namespace Sklep.Models.DTO.Workers;

public class WorkerFormDto
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;
    public int DepartmentId { get; set; }
    public string DepartmentName { get; set; } = string.Empty;
    public int JobPositionId { get; set; }
    public string JobPositionName { get; set; } = string.Empty;
    public int Status { get; set; }
    public string StatusLabel { get; set; } = string.Empty;
    public string EmployeeNumber { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public string? UserId { get; set; }
    public string InstitutionalEmail { get; set; } = string.Empty;
    public bool HasPortalAccount { get; set; }
    public IList<WorkerPortalFunctionDto> PortalFunctions { get; set; } = new List<WorkerPortalFunctionDto>();
    public IList<int> PortalFunctionIds { get; set; } = new List<int>();
}
