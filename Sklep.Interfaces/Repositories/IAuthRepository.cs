using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.Auth;

namespace Sklep.Interfaces.Repositories;

public interface IAuthRepository
{
    Task<CurrentUserDto> RegisterAsync(RegisterRequest request);
    Task<CurrentUserDto> LoginAsync(LoginRequest request);
    Task<CurrentUserDto?> GetCurrentUserAsync(string userId);
    Task<MobileLoginTicketDto> CreateMobileLoginTicketAsync(
        string userId,
        MobileLoginTicketRequest request);
    Task<CurrentUserDto?> ConsumeMobileLoginTicketAsync(MobileLoginExchangeRequest request);
    Task<IssuedRefreshTokenDto> IssueRefreshTokenAsync(
        string userId,
        int absoluteLifetimeDays,
        int idleTimeoutMinutes);
    Task<RotatedRefreshTokenDto?> RotateRefreshTokenAsync(
        string refreshToken,
        int absoluteLifetimeDays,
        int idleTimeoutMinutes);
    Task RevokeRefreshTokenAsync(string refreshToken);
    Task RevokeAllRefreshTokensAsync(string userId);
    Task ChangePasswordAsync(string userId, ChangePasswordRequest request);
}
