using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.Auth;

namespace Sklep.Services.Services
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<User> _userManager;
        private readonly IConfiguration _configuration;

        public AuthService(UserManager<User> userManager, IConfiguration configuration)
        {
            _userManager = userManager;
            _configuration = configuration;
        }

        public async Task<AuthResponseDto> Register(RegisterRequest request)
        {
            if (request.Password != request.ConfirmPassword)
            {
                throw new InvalidOperationException("Hasła nie są takie same.");
            }

            var user = new User
            {
                Id = Guid.NewGuid().ToString(),
                UserName = request.UserName.Trim(),
                Email = request.Email.Trim(),
                IsActive = true,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            var result = await _userManager.CreateAsync(user, request.Password);
            ThrowIfFailed(result);

            return await BuildAuthResponse(user);
        }

        public async Task<AuthResponseDto> Login(LoginRequest request)
        {
            var user = await FindByLogin(request.Login.Trim());

            if (user is null || user.IsDeleted)
            {
                throw new InvalidOperationException("Nieprawidłowy login lub hasło.");
            }

            if (!user.IsActive)
            {
                throw new InvalidOperationException("Użytkownik jest nieaktywny.");
            }

            var isPasswordValid = await _userManager.CheckPasswordAsync(user, request.Password);
            if (!isPasswordValid)
            {
                throw new InvalidOperationException("Nieprawidłowy login lub hasło.");
            }

            user.LastLoginAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);

            return await BuildAuthResponse(user);
        }

        public async Task<CurrentUserDto?> GetCurrentUser(string userId)
        {
            var user = await _userManager.FindByIdAsync(userId);
            if (user is null || user.IsDeleted)
            {
                return null;
            }

            return await MapCurrentUser(user);
        }

        private async Task<User?> FindByLogin(string login)
        {
            if (string.IsNullOrWhiteSpace(login))
            {
                return null;
            }

            if (login.Contains('@'))
            {
                var byEmail = await _userManager.FindByEmailAsync(login);
                if (byEmail is not null)
                {
                    return byEmail;
                }
            }

            return await _userManager.FindByNameAsync(login);
        }

        private async Task<AuthResponseDto> BuildAuthResponse(User user)
        {
            var currentUser = await MapCurrentUser(user);
            var expiresAtUtc = DateTime.UtcNow.AddHours(12);

            return new AuthResponseDto
            {
                Token = await GenerateJwtToken(user, currentUser.Roles, expiresAtUtc),
                ExpiresAtUtc = expiresAtUtc,
                User = currentUser
            };
        }

        private async Task<CurrentUserDto> MapCurrentUser(User user)
        {
            var roles = await _userManager.GetRolesAsync(user);

            return new CurrentUserDto
            {
                Id = user.Id,
                UserName = user.UserName ?? string.Empty,
                Email = user.Email ?? string.Empty,
                IsEmailConfirmed = user.EmailConfirmed,
                IsActive = user.IsActive,
                Roles = roles.ToList()
            };
        }

        private async Task<string> GenerateJwtToken(User user, IList<string> roles, DateTime expiresAtUtc)
        {
            var jwtSection = _configuration.GetSection("Jwt");
            var key = jwtSection["Key"]
                ?? throw new InvalidOperationException("Brak konfiguracji Jwt:Key.");
            var issuer = jwtSection["Issuer"]
                ?? throw new InvalidOperationException("Brak konfiguracji Jwt:Issuer.");
            var audience = jwtSection["Audience"]
                ?? throw new InvalidOperationException("Brak konfiguracji Jwt:Audience.");

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, user.Id),
                new(ClaimTypes.Name, user.UserName ?? string.Empty)
            };

            if (!string.IsNullOrWhiteSpace(user.Email))
            {
                claims.Add(new Claim(ClaimTypes.Email, user.Email));
            }

            claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));

            var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: expiresAtUtc,
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private static void ThrowIfFailed(IdentityResult result)
        {
            if (result.Succeeded)
            {
                return;
            }

            var message = string.Join(" ", result.Errors.Select(error => error.Description));
            throw new InvalidOperationException(message);
        }
    }
}
