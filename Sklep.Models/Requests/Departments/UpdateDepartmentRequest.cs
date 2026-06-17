namespace Sklep.Models.Requests.Departments;

public class UpdateDepartmentRequest
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
}
