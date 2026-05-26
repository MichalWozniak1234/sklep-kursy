namespace Sklep.Models.DTO.Students;

public class CustomerPromotionResultDto
{
    public bool WasPromoted { get; set; }
    public bool ShouldSendCredentialsEmail { get; set; }
    public int? StudentProfileId { get; set; }
    public string InstitutionalEmail { get; set; } = string.Empty;
    public string PortalLoginEmail { get; set; } = string.Empty;
    public string TemporaryPassword { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public int InstitutionalAccountProvisioningStatus { get; set; }
    public string InstitutionalAccountProvisioningMessage { get; set; } = string.Empty;
    public IReadOnlyList<string> CourseTitles { get; set; } = Array.Empty<string>();
}
