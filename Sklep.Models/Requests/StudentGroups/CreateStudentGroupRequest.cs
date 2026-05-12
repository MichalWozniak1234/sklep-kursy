namespace Sklep.Models.Requests.StudentGroups;

public class CreateStudentGroupRequest
{
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int? CurrentSemesterNumber { get; set; }
    public string Notes { get; set; } = string.Empty;
}
