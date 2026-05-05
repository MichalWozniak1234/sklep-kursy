using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Users;
using Sklep.Models.Requests.Users;

namespace Sklep.Infrastructure.Repositories;

public class UserRepository : BaseRepository, IUserRepository
{
    private readonly UserManager<User> _userManager;
    private readonly RoleManager<Role> _roleManager;

    public UserRepository(
        SklepDbContext context,
        UserManager<User> userManager,
        RoleManager<Role> roleManager)
        : base(context)
    {
        _userManager = userManager;
        _roleManager = roleManager;
    }

    public async Task<IList<UserDto>> GetAllAsync(bool includeDeleted = false)
    {
        var users = await Context.Users
            .AsNoTracking()
            .IgnoreQueryFilters()
            .Where(user => includeDeleted || !user.IsDeleted)
            .Include(user => user.BuyerProfile)
            .OrderBy(user => user.UserName)
            .ToListAsync();

        var result = new List<UserDto>(users.Count);

        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);
            result.Add(MapUserDto(user, roles));
        }

        return result;
    }

    public async Task<UserDto?> GetByIdAsync(string id)
    {
        var user = await Context.Users
            .AsNoTracking()
            .IgnoreQueryFilters()
            .Include(item => item.BuyerProfile)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (user is null)
        {
            return null;
        }

        var roles = await _userManager.GetRolesAsync(user);
        return MapUserDto(user, roles);
    }

    public async Task<IList<string>> GetAvailableRolesAsync()
    {
        return await _roleManager.Roles
            .IgnoreQueryFilters()
            .Where(role => !role.IsDeleted)
            .OrderBy(role => role.Name)
            .Select(role => role.Name!)
            .ToListAsync();
    }

    public async Task<UserRolesDto?> GetRolesAsync(string id)
    {
        var user = await Context.Users
            .AsNoTracking()
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == id);

        if (user is null)
        {
            return null;
        }

        var roles = await _userManager.GetRolesAsync(user);

        return new UserRolesDto
        {
            Id = user.Id,
            UserName = user.UserName ?? string.Empty,
            Email = user.Email ?? string.Empty,
            Roles = roles.OrderBy(role => role).ToList()
        };
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest request)
    {
        var user = new User
        {
            Id = Guid.NewGuid().ToString(),
            UserName = request.UserName.Trim(),
            Email = request.Email.Trim(),
            EmailConfirmed = request.IsEmailConfirmed,
            IsActive = request.IsActive
        };

        var result = await _userManager.CreateAsync(user, request.Password);
        ThrowIfFailed(result);

        return await GetByIdAsync(user.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego uzytkownika.");
    }

    public async Task<UserDto?> UpdateAsync(UpdateUserRequest request)
    {
        var user = await Context.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == request.Id);
        if (user is null)
        {
            return null;
        }

        user.UserName = request.UserName.Trim();
        user.Email = request.Email.Trim();
        user.EmailConfirmed = request.IsEmailConfirmed;
        user.IsActive = request.IsActive;

        var result = await _userManager.UpdateAsync(user);
        ThrowIfFailed(result);

        return await GetByIdAsync(user.Id);
    }

    public async Task<UserDto?> UpdateRolesAsync(UpdateUserRolesRequest request)
    {
        var user = await Context.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == request.Id);
        if (user is null)
        {
            return null;
        }

        var requestedRoles = request.Roles
            .Where(role => !string.IsNullOrWhiteSpace(role))
            .Select(role => role.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var availableRoles = await _roleManager.Roles
            .IgnoreQueryFilters()
            .Where(role => !role.IsDeleted)
            .Select(role => role.Name!)
            .ToListAsync();

        var invalidRoles = requestedRoles
            .Except(availableRoles, StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (invalidRoles.Count > 0)
        {
            throw new InvalidOperationException($"Nie istnieją role: {string.Join(", ", invalidRoles)}.");
        }

        var currentRoles = await _userManager.GetRolesAsync(user);
        var rolesToAdd = requestedRoles.Except(currentRoles, StringComparer.OrdinalIgnoreCase).ToList();
        var rolesToRemove = currentRoles.Except(requestedRoles, StringComparer.OrdinalIgnoreCase).ToList();

        if (rolesToRemove.Count > 0)
        {
            var removeResult = await _userManager.RemoveFromRolesAsync(user, rolesToRemove);
            ThrowIfFailed(removeResult);
        }

        if (rolesToAdd.Count > 0)
        {
            var addResult = await _userManager.AddToRolesAsync(user, rolesToAdd);
            ThrowIfFailed(addResult);
        }

        return await GetByIdAsync(user.Id);
    }

    public async Task SetPasswordAsync(SetUserPasswordRequest request)
    {
        if (request.NewPassword != request.ConfirmPassword)
        {
            throw new InvalidOperationException("Hasła nie są takie same.");
        }

        var user = await Context.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == request.Id);
        if (user is null)
        {
            return;
        }

        if (await _userManager.HasPasswordAsync(user))
        {
            var removePasswordResult = await _userManager.RemovePasswordAsync(user);
            ThrowIfFailed(removePasswordResult);
        }

        var result = await _userManager.AddPasswordAsync(user, request.NewPassword);
        ThrowIfFailed(result);

        await _userManager.UpdateAsync(user);
    }

    public async Task ActivateAsync(string id)
    {
        var user = await Context.Users.IgnoreQueryFilters().FirstOrDefaultAsync(item => item.Id == id);
        if (user is null)
        {
            return;
        }

        if (user.IsDeleted)
        {
            throw new InvalidOperationException("Nie można aktywować usuniętego użytkownika. Najpierw go przywróć.");
        }

        user.IsActive = true;
        await _userManager.UpdateAsync(user);
    }

    public async Task DeactivateAsync(string id)
    {
        var user = await Context.Users.IgnoreQueryFilters().FirstOrDefaultAsync(item => item.Id == id);
        if (user is null)
        {
            return;
        }

        user.IsActive = false;
        await _userManager.UpdateAsync(user);
    }

    public async Task ConfirmEmailAsync(string id)
    {
        var user = await Context.Users.IgnoreQueryFilters().FirstOrDefaultAsync(item => item.Id == id);
        if (user is null)
        {
            return;
        }

        user.EmailConfirmed = true;
        await _userManager.UpdateAsync(user);
    }

    public async Task UnconfirmEmailAsync(string id)
    {
        var user = await Context.Users.IgnoreQueryFilters().FirstOrDefaultAsync(item => item.Id == id);
        if (user is null)
        {
            return;
        }

        user.EmailConfirmed = false;
        await _userManager.UpdateAsync(user);
    }

    public async Task DeleteAsync(string id)
    {
        var user = await Context.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);
        if (user is null)
        {
            return;
        }

        user.IsDeleted = true;
        user.IsActive = false;
        await _userManager.UpdateAsync(user);
    }

    public async Task RestoreAsync(string id)
    {
        var user = await Context.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == id && item.IsDeleted);
        if (user is null)
        {
            return;
        }

        user.IsDeleted = false;
        user.IsActive = true;
        await _userManager.UpdateAsync(user);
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

    private static UserDto MapUserDto(User user, IList<string> roles)
    {
        var orderedRoles = roles.OrderBy(role => role).ToList();

        return new UserDto
        {
            Id = user.Id,
            UserName = user.UserName ?? string.Empty,
            Email = user.Email ?? string.Empty,
            Roles = orderedRoles,
            RolesLabel = orderedRoles.Count == 0 ? "Brak ról" : string.Join(", ", orderedRoles),
            IsEmailConfirmed = user.EmailConfirmed,
            EmailConfirmationLabel = user.EmailConfirmed ? "Potwierdzony" : "Niepotwierdzony",
            IsActive = user.IsActive,
            ActiveLabel = user.IsActive ? "Aktywny" : "Nieaktywny",
            IsDeleted = user.IsDeleted,
            StatusLabel = GetStatusLabel(user),
            LastLoginAt = user.LastLoginAt,
            CreateDatetimeAt = user.CreateDatetimeAt,
            BuyerProfileId = user.BuyerProfile?.Id,
            HasBuyerProfile = user.BuyerProfile is not null && !user.BuyerProfile.IsDeleted,
            BuyerProfileFullName = BuildBuyerProfileFullName(user.BuyerProfile)
        };
    }

    private static string GetStatusLabel(User user)
    {
        if (user.IsDeleted)
        {
            return "Usunięty";
        }

        return user.IsActive ? "Aktywny" : "Nieaktywny";
    }

    private static string BuildBuyerProfileFullName(BuyerProfile? buyerProfile)
    {
        if (buyerProfile is null || buyerProfile.IsDeleted)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[] { buyerProfile.FirstName, buyerProfile.MiddleName, buyerProfile.LastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }
}
