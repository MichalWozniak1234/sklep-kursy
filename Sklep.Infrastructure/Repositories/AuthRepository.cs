using Microsoft.AspNetCore.Identity;
using Sklep.Data.Data.Security;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.Auth;

namespace Sklep.Infrastructure.Repositories;

public class AuthRepository : IAuthRepository
{
    private readonly UserManager<User> _userManager;
    private readonly ISecurityLogService _securityLogService;

    public AuthRepository(UserManager<User> userManager, ISecurityLogService securityLogService)
    {
        _userManager = userManager;
        _securityLogService = securityLogService;
    }

    public async Task<CurrentUserDto> RegisterAsync(RegisterRequest request)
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
            IsActive = true
        };

        var result = await _userManager.CreateAsync(user, request.Password);
        ThrowIfFailed(result);

        return await MapCurrentUser(user);
    }

    public async Task<CurrentUserDto> LoginAsync(LoginRequest request)
    {
        var login = request.Login.Trim();
        var user = await FindByLogin(login);

        if (user is null || user.IsDeleted)
        {
            if (user is null)
            {
                await _securityLogService.LogLoginFailed(login, SecurityFailureReasons.UserNotFound);
            }
            else
            {
                await _securityLogService.LogLoginFailed(login, SecurityFailureReasons.DeletedUser, user.Id);
            }

            throw new InvalidOperationException("Nieprawidłowy login lub hasło.");
        }

        if (!user.IsActive)
        {
            await _securityLogService.LogLoginFailed(login, SecurityFailureReasons.InactiveUser, user.Id);

            throw new InvalidOperationException("Użytkownik jest nieaktywny.");
        }

        var isPasswordValid = await _userManager.CheckPasswordAsync(user, request.Password);
        if (!isPasswordValid)
        {
            await _securityLogService.LogLoginFailed(login, SecurityFailureReasons.InvalidPassword, user.Id);

            throw new InvalidOperationException("Nieprawidłowy login lub hasło.");
        }

        user.LastLoginAt = DateTime.UtcNow;
        await _userManager.UpdateAsync(user);
        await _securityLogService.LogLoginSucceeded(user.Id, login);

        return await MapCurrentUser(user);
    }

    public async Task<CurrentUserDto?> GetCurrentUserAsync(string userId)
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
