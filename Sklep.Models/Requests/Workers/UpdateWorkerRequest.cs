namespace Sklep.Models.Requests.Workers;

public class UpdateWorkerRequest
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;
    public int DepartmentId { get; set; }
    public int JobPositionId { get; set; }
    public int Status { get; set; } = 0;
    public string EmployeeNumber { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}
