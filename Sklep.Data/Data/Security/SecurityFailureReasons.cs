namespace Sklep.Data.Data.Security;

public static class SecurityFailureReasons
{
    public const string UserNotFound = nameof(UserNotFound);
    public const string DeletedUser = nameof(DeletedUser);
    public const string InactiveUser = nameof(InactiveUser);
    public const string InvalidPassword = nameof(InvalidPassword);
}
