using Sklep.Models.DTO.Students;

namespace Sklep.Interfaces.Services;

public interface IInstitutionalAccountProvisioningService
{
    Task<InstitutionalAccountProvisioningResult> ProvisionStudentAccountAsync(
        InstitutionalAccountProvisioningRequest request,
        CancellationToken cancellationToken = default);

    Task<InstitutionalAccountProvisioningResult> RetryFailedProvisioningAsync(
        int studentProfileId,
        CancellationToken cancellationToken = default);
}
