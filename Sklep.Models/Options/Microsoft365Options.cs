namespace Sklep.Models.Options;

public class Microsoft365Options
{
    public const string SectionName = "Microsoft365";

    /// <summary>
    /// Gdy false — konto studenckie jest rejestrowane jako oczekujące (Pending),
    /// hasło tymczasowe jest zapisywane zaszyfrowane do późniejszej synchronizacji z Azure AD.
    /// </summary>
    public bool Enabled { get; set; }

    public string TenantId { get; set; } = string.Empty;

    public string ClientId { get; set; } = string.Empty;

    public string ClientSecret { get; set; } = string.Empty;

    /// <summary>
    /// Opcjonalny identyfikator SKU licencji przypisywanej po utworzeniu użytkownika (np. Microsoft 365 A1).
    /// </summary>
    public string DefaultLicenseSkuId { get; set; } = string.Empty;

    /// <summary>
    /// Polityka hasła przy tworzeniu użytkownika w Graph API (np. ForceChangePasswordNextSignIn).
    /// </summary>
    public string PasswordProfileForceChangePolicy { get; set; } = "ForceChangePasswordNextSignIn";
}
