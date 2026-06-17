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
    Task ChangePasswordAsync(string userId, ChangePasswordRequest request);
}
