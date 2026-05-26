using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Services.InstitutionalAccounts;
using Sklep.Models.DTO.Students;

namespace Sklep.Infrastructure.Services.InstitutionalAccounts;

public class PendingInstitutionalAccountProvisioner
{
    private readonly SklepDbContext _context;
    private readonly InstitutionalAccountPasswordProtector _passwordProtector;
    private readonly ILogger<PendingInstitutionalAccountProvisioner> _logger;

    public PendingInstitutionalAccountProvisioner(
        SklepDbContext context,
        InstitutionalAccountPasswordProtector passwordProtector,
        ILogger<PendingInstitutionalAccountProvisioner> logger)
    {
        _context = context;
        _passwordProtector = passwordProtector;
        _logger = logger;
    }

    public async Task<InstitutionalAccountProvisioningResult> RegisterPendingAccountAsync(
        InstitutionalAccountProvisioningRequest request,
        CancellationToken cancellationToken)
    {
        var studentProfile = await _context.StudentProfiles
            .FirstOrDefaultAsync(
                profile => profile.Id == request.StudentProfileId && !profile.IsDeleted,
                cancellationToken);

        if (studentProfile is null)
        {
            return new InstitutionalAccountProvisioningResult
            {
                Status = (int)InstitutionalAccountProvisioningStatus.Failed,
                Message = "Nie znaleziono profilu studenta."
            };
        }

        studentProfile.InstitutionalAccountProvisioningStatus = InstitutionalAccountProvisioningStatus.Pending;
        studentProfile.InstitutionalAccountPendingPasswordProtected =
            _passwordProtector.Protect(request.TemporaryPassword);
        studentProfile.InstitutionalAccountLastProvisioningError = null;
        studentProfile.InstitutionalAccountAzureObjectId = null;
        studentProfile.InstitutionalAccountProvisionedAtUtc = null;

        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation(
            "Konto instytucjonalne {InstitutionalEmail} zarejestrowane jako oczekujące (Microsoft365.Enabled=false). StudentProfileId={StudentProfileId}",
            request.InstitutionalEmail,
            request.StudentProfileId);

        return new InstitutionalAccountProvisioningResult
        {
            Status = (int)InstitutionalAccountProvisioningStatus.Pending,
            Message =
                "Integracja Microsoft 365 jest wyłączona. Konto studenckie oczekuje na synchronizację z Azure AD."
        };
    }
}
