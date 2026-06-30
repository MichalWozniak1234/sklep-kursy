namespace Sklep.Models.DTO.Workers;

public class CreateWorkerPortalAccountResultDto
{
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string TemporaryPassword { get; set; } = string.Empty;
    public WorkerFormDto Worker { get; set; } = new();
}
