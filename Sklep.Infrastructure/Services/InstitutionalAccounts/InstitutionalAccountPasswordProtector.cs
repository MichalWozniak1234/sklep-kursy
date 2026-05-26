using Microsoft.AspNetCore.DataProtection;

namespace Sklep.Infrastructure.Services.InstitutionalAccounts;

public class InstitutionalAccountPasswordProtector
{
    private const string ProtectorPurpose = "Sklep.InstitutionalAccount.PendingPassword.v1";
    private readonly IDataProtector _protector;

    public InstitutionalAccountPasswordProtector(IDataProtectionProvider dataProtectionProvider)
    {
        _protector = dataProtectionProvider.CreateProtector(ProtectorPurpose);
    }

    public string Protect(string plaintext)
    {
        return _protector.Protect(plaintext);
    }

    public string Unprotect(string protectedValue)
    {
        return _protector.Unprotect(protectedValue);
    }
}
