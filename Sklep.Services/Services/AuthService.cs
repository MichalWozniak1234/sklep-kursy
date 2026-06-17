using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.Auth;

namespace Sklep.Services.Services;

public class AuthService : IAuthService
{
    private readonly IAuthRepository _authRepository;
    private readonly IConfiguration _configuration;

    public AuthService(IAuthRepository authRepository, IConfiguration configuration)
    {
        _authRepository = authRepository;
        _configuration = configuration;
    }

    public async Task<AuthResponseDto> Register(RegisterRequest request)
    {
        var currentUser = await _authRepository.RegisterAsync(request);
        return BuildAuthResponse(currentUser);
    }

    public async Task<AuthResponseDto> Login(LoginRequest request)
    {
        var currentUser = await _authRepository.LoginAsync(request);
        return BuildAuthResponse(currentUser);
    }

    public async Task<CurrentUserDto?> GetCurrentUser(string userId)
    {
        return await _authRepository.GetCurrentUserAsync(userId);
    }

    public async Task<MobileLoginTicketDto> CreateMobileLoginTicket(
        string userId,
        MobileLoginTicketRequest request)
    {
        return await _authRepository.CreateMobileLoginTicketAsync(userId, request);
    }

    public async Task<AuthResponseDto> ExchangeMobileLoginTicket(MobileLoginExchangeRequest request)
    {
        var currentUser = await _authRepository.ConsumeMobileLoginTicketAsync(request);
        if (currentUser is null)
        {
            throw new InvalidOperationException("Nieprawidłowy lub wygasły kod logowania.");
        }

        return BuildAuthResponse(currentUser);
    }

    public async Task ChangePasswordAsync(string userId, ChangePasswordRequest request)
    {
        await _authRepository.ChangePasswordAsync(userId, request);
    }

    private AuthResponseDto BuildAuthResponse(CurrentUserDto currentUser)
    {
        var expiresAtUtc = DateTime.UtcNow.AddHours(12);

        return new AuthResponseDto
        {
            Token = GenerateJwtToken(currentUser, expiresAtUtc),
            ExpiresAtUtc = expiresAtUtc,
            User = currentUser
        };
    }

    private string GenerateJwtToken(CurrentUserDto user, DateTime expiresAtUtc)
    {
        var jwtSection = _configuration.GetSection("Jwt");
        var key = GetRequiredConfigurationValue(jwtSection, "Key", "Jwt:Key");
        var issuer = GetRequiredConfigurationValue(jwtSection, "Issuer", "Jwt:Issuer");
        var audience = GetRequiredConfigurationValue(jwtSection, "Audience", "Jwt:Audience");

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Name, user.UserName),
            new("portal_zone", user.PortalZone)
        };

        if (!string.IsNullOrWhiteSpace(user.Email))
        {
            claims.Add(new Claim(ClaimTypes.Email, user.Email));
        }

        claims.AddRange(user.Roles.Select(role => new Claim(ClaimTypes.Role, role)));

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

    private static string GetRequiredConfigurationValue(
        IConfiguration configuration,
        string key,
        string displayName)
    {
        var value = configuration[key];
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new InvalidOperationException($"Brak konfiguracji {displayName}.");
        }

        return value;
    }
}
