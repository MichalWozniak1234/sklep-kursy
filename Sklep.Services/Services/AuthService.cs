using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Options;
using Sklep.Models.Requests.Auth;

namespace Sklep.Services.Services;

public class AuthService : IAuthService
{
    private readonly IAuthRepository _authRepository;
    private readonly JwtOptions _jwtOptions;

    public AuthService(IAuthRepository authRepository, IOptions<JwtOptions> jwtOptions)
    {
        _authRepository = authRepository;
        _jwtOptions = jwtOptions.Value;
    }

    public async Task<AuthResponseDto> Register(RegisterRequest request)
    {
        var currentUser = await _authRepository.RegisterAsync(request);
        return await BuildAuthResponseAsync(currentUser);
    }

    public async Task<AuthResponseDto> Login(LoginRequest request)
    {
        var currentUser = await _authRepository.LoginAsync(request);
        return await BuildAuthResponseAsync(currentUser);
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

        return await BuildAuthResponseAsync(currentUser);
    }

    public async Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenRequest request)
    {
        var rotated = await _authRepository.RotateRefreshTokenAsync(
            request.RefreshToken,
            _jwtOptions.RefreshTokenAbsoluteLifetimeDays,
            _jwtOptions.RefreshTokenIdleTimeoutMinutes);

        if (rotated is null)
        {
            throw new InvalidOperationException("Nieprawidłowy lub wygasły refresh token.");
        }

        var currentUser = await _authRepository.GetCurrentUserAsync(rotated.UserId);
        if (currentUser is null)
        {
            throw new InvalidOperationException("Nie znaleziono użytkownika powiązanego z sesją.");
        }

        return BuildAuthResponse(currentUser, new IssuedRefreshTokenDto
        {
            Token = rotated.Token,
            ExpiresAtUtc = rotated.ExpiresAtUtc,
            IdleExpiresAtUtc = rotated.IdleExpiresAtUtc
        });
    }

    public async Task LogoutAsync(LogoutRequest request)
    {
        await _authRepository.RevokeRefreshTokenAsync(request.RefreshToken);
    }

    public async Task ChangePasswordAsync(string userId, ChangePasswordRequest request)
    {
        await _authRepository.ChangePasswordAsync(userId, request);
    }

    private async Task<AuthResponseDto> BuildAuthResponseAsync(CurrentUserDto currentUser)
    {
        var refreshToken = await _authRepository.IssueRefreshTokenAsync(
            currentUser.Id,
            _jwtOptions.RefreshTokenAbsoluteLifetimeDays,
            _jwtOptions.RefreshTokenIdleTimeoutMinutes);

        return BuildAuthResponse(currentUser, refreshToken);
    }

    private AuthResponseDto BuildAuthResponse(
        CurrentUserDto currentUser,
        IssuedRefreshTokenDto refreshToken)
    {
        var expiresAtUtc = DateTime.UtcNow.AddMinutes(_jwtOptions.AccessTokenLifetimeMinutes);

        return new AuthResponseDto
        {
            Token = GenerateJwtToken(currentUser, expiresAtUtc),
            ExpiresAtUtc = expiresAtUtc,
            RefreshToken = refreshToken.Token,
            RefreshExpiresAtUtc = refreshToken.ExpiresAtUtc,
            RefreshIdleExpiresAtUtc = refreshToken.IdleExpiresAtUtc,
            User = currentUser
        };
    }

    private string GenerateJwtToken(CurrentUserDto user, DateTime expiresAtUtc)
    {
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
        claims.AddRange(user.PortalFunctions.Select(function => new Claim(PortalFunctionClaimTypes.PortalFunction, function)));

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtOptions.Key));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _jwtOptions.Issuer,
            audience: _jwtOptions.Audience,
            claims: claims,
            expires: expiresAtUtc,
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
