using Sklep.Data.Data;
using Sklep.Data.Data.Security;
using Sklep.Interfaces.Context;
using Sklep.Interfaces.Services;

namespace Sklep.Infrastructure.Services;

public class SecurityLogService : ISecurityLogService
{
    private readonly SklepDbContext _context;
    private readonly IRequestContext _requestContext;

    public SecurityLogService(SklepDbContext context, IRequestContext requestContext)
    {
        _context = context;
        _requestContext = requestContext;
    }

    public Task LogLoginSucceeded(string userId, string userNameOrEmail)
    {
        return AddLog(SecurityEventTypes.LoginSucceeded, true, userId, userNameOrEmail, null);
    }

    public Task LogLoginFailed(string userNameOrEmail, string failureReason, string? userId = null)
    {
        return AddLog(SecurityEventTypes.LoginFailed, false, userId, userNameOrEmail, failureReason);
    }

    private async Task AddLog(string eventType, bool isSuccessful, string? userId, string userNameOrEmail, string? failureReason)
    {
        _context.SecurityLogs.Add(new SecurityLog
        {
            OccurredAtUtc = DateTime.UtcNow,
            EventType = eventType,
            IsSuccessful = isSuccessful,
            UserId = userId,
            UserNameOrEmail = userNameOrEmail,
            FailureReason = failureReason,
            IpAddress = _requestContext.IpAddress,
            UserAgent = _requestContext.UserAgent
        });

        await _context.SaveChangesAsync();
    }
}
