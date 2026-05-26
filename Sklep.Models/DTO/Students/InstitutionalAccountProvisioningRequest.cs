namespace Sklep.Models.DTO.Students;

public class InstitutionalAccountProvisioningRequest
{
    public int StudentProfileId { get; set; }
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string TemporaryPassword { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
}
