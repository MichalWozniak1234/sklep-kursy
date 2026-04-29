using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.Auth;

namespace Sklep.Interfaces.Services
{
    public interface IAuthService
    {
        Task<AuthResponseDto> Register(RegisterRequest request);
        Task<AuthResponseDto> Login(LoginRequest request);
        Task<CurrentUserDto?> GetCurrentUser(string userId);
    }
}
