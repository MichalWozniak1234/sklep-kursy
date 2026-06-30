using Sklep.Models.DTO.Students;

namespace Sklep.Interfaces.Services;

/// <summary>
/// Niskopoziomowa integracja z Microsoft Graph (Azure AD).
/// Obecnie stub — implementacja docelowa po podpisaniu kontraktu M365.
/// </summary>
public interface IMicrosoftGraphInstitutionalAccountProvisioner
{
    Task<InstitutionalAccountProvisioningResult> CreateUserAsync(
        InstitutionalAccountProvisioningRequest request,
        CancellationToken cancellationToken = default);
}
