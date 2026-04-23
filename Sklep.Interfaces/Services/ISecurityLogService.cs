namespace Sklep.Interfaces.Services;

public interface ISecurityLogService
{
    Task LogLoginSucceeded(string userId, string userNameOrEmail);
    Task LogLoginFailed(string userNameOrEmail, string failureReason, string? userId = null);
}
