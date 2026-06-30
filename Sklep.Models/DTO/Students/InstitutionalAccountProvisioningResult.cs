namespace Sklep.Models.DTO.Students;

public class InstitutionalAccountProvisioningResult
{
    public int Status { get; set; }
    public bool WasProvisioned { get; set; }
    public string? AzureObjectId { get; set; }
    public string Message { get; set; } = string.Empty;
}
