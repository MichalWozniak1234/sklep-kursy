using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Students;
using Sklep.Models.Options;
namespace Sklep.Infrastructure.Services.InstitutionalAccounts;

/// <summary>
/// Stub integracji Microsoft Graph — miejsce na utworzenie użytkownika w Azure AD
/// (POST /users, przypisanie licencji, PasswordProfile.ForceChangePasswordNextSignIn).
/// </summary>
public class MicrosoftGraphInstitutionalAccountProvisioner : IMicrosoftGraphInstitutionalAccountProvisioner
{
    private readonly Microsoft365Options _options;
    private readonly ILogger<MicrosoftGraphInstitutionalAccountProvisioner> _logger;

    public MicrosoftGraphInstitutionalAccountProvisioner(
        IOptions<Microsoft365Options> options,
        ILogger<MicrosoftGraphInstitutionalAccountProvisioner> logger)
    {
        _options = options.Value;
        _logger = logger;
    }

    public Task<InstitutionalAccountProvisioningResult> CreateUserAsync(
        InstitutionalAccountProvisioningRequest request,
        CancellationToken cancellationToken = default)
    {
        _logger.LogWarning(
            """
            Microsoft365.Enabled=true, ale integracja Graph nie jest jeszcze wdrożona.
            StudentProfileId={StudentProfileId}, UPN={InstitutionalEmail}, TenantId={TenantId}
            Kolejne kroki: Microsoft Graph SDK, client credentials flow, POST /users.
            """,
            request.StudentProfileId,
            request.InstitutionalEmail,
            _options.TenantId);

        return Task.FromResult(new InstitutionalAccountProvisioningResult
        {
            Status = (int)InstitutionalAccountProvisioningStatus.Failed,
            Message =
                "Integracja Microsoft Graph nie jest jeszcze wdrożona. Skonfiguruj aplikację w Azure AD i uzupełnij implementację CreateUserAsync."
        });
    }
}
