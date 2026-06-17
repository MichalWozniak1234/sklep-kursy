namespace Sklep.Models.Requests.JobPositions;

public class UpdateJobPositionRequest
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
}
