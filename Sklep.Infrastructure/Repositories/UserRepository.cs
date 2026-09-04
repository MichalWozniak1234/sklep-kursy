using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Users;
using Sklep.Models.Paging;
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

    public async Task<PagedResult<UserListItemDto>> GetUserListAsync(UserListQuery query)
    {
        query.Normalize();

        var filtered = ApplyUserListFilters(
            Context.Users.AsNoTracking().IgnoreQueryFilters(),
            query);

        var totalCount = await filtered.CountAsync();
        var pageRows = await ApplyUserListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
            .Select(user => new UserProjection
            {
                Id = user.Id,
                UserName = user.UserName ?? string.Empty,
                Email = user.Email ?? string.Empty,
                IsEmailConfirmed = user.EmailConfirmed,
                IsActive = user.IsActive,
                IsDeleted = user.IsDeleted,
                LastLoginAt = user.LastLoginAt,
                CreateDatetimeAt = user.CreateDatetimeAt,
                BuyerProfileId = user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                    ? user.BuyerProfile.Id
                    : null,
                HasBuyerProfile = user.BuyerProfile != null && !user.BuyerProfile.IsDeleted,
                BuyerProfileFirstName = user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                    ? user.BuyerProfile.FirstName
                    : string.Empty,
                BuyerProfileMiddleName = user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                    ? user.BuyerProfile.MiddleName
                    : string.Empty,
                BuyerProfileLastName = user.BuyerProfile != null && !user.BuyerProfile.IsDeleted
                    ? user.BuyerProfile.LastName
                    : string.Empty
            })
            .ToListAsync();

        var rolesByUserId = await GetRolesByUserIdsAsync(pageRows.Select(user => user.Id).ToList());
        var items = pageRows
            .Select(user => MapUserListItemDto(user, GetRolesForUser(rolesByUserId, user.Id)))
            .ToList();

        return PagedResult<UserListItemDto>.Create(items, query.Page, query.PageSize, totalCount);
    }

    private IQueryable<User> ApplyUserListFilters(IQueryable<User> users, UserListQuery query)
    {
        if (!query.IncludeDeleted)
        {
            users = users.Where(user => !user.IsDeleted);
        }

        if (string.Equals(query.ActivityStatus, "active", StringComparison.OrdinalIgnoreCase))
        {
            users = users.Where(user => user.IsActive);
        }
        else if (string.Equals(query.ActivityStatus, "inactive", StringComparison.OrdinalIgnoreCase))
        {
            users = users.Where(user => !user.IsActive);
        }

        if (string.Equals(query.EmailStatus, "confirmed", StringComparison.OrdinalIgnoreCase))
        {
            users = users.Where(user => user.EmailConfirmed);
        }
        else if (string.Equals(query.EmailStatus, "unconfirmed", StringComparison.OrdinalIgnoreCase))
        {
            users = users.Where(user => !user.EmailConfirmed);
        }

        if (string.Equals(query.HasBuyerProfile, "yes", StringComparison.OrdinalIgnoreCase))
        {
            users = users.Where(user => user.BuyerProfile != null && !user.BuyerProfile.IsDeleted);
        }
        else if (string.Equals(query.HasBuyerProfile, "no", StringComparison.OrdinalIgnoreCase))
        {
            users = users.Where(user => user.BuyerProfile == null || user.BuyerProfile.IsDeleted);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return users;
        }

        var normalizedLogin = search.ToUpperInvariant();
        var matchingRoleUserIds = Context.UserRoles
            .Join(
                Context.Roles.IgnoreQueryFilters().AsNoTracking().Where(role => !role.IsDeleted),
                userRole => userRole.RoleId,
                role => role.Id,
                (userRole, role) => new { userRole.UserId, RoleName = role.Name ?? string.Empty })
            .Where(item => item.RoleName.Contains(search))
            .Select(item => item.UserId);

        return users.Where(user =>
            (user.NormalizedUserName != null && user.NormalizedUserName.StartsWith(normalizedLogin)) ||
            (user.NormalizedEmail != null && user.NormalizedEmail.StartsWith(normalizedLogin)) ||
            (user.BuyerProfile != null &&
             !user.BuyerProfile.IsDeleted &&
             (user.BuyerProfile.LastName.StartsWith(search) ||
              user.BuyerProfile.FirstName.StartsWith(search))) ||
            matchingRoleUserIds.Contains(user.Id));
    }

    private IQueryable<User> ApplyUserListSort(IQueryable<User> users, UserListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "username" => descending
                ? users.OrderByDescending(user => user.UserName)
                : users.OrderBy(user => user.UserName),
            "email" => descending
                ? users.OrderByDescending(user => user.Email)
                : users.OrderBy(user => user.Email),
            "roleslabel" => descending
                ? users.OrderByDescending(user => Context.UserRoles
                    .Where(userRole => userRole.UserId == user.Id)
                    .Join(
                        Context.Roles.IgnoreQueryFilters().Where(role => !role.IsDeleted),
                        userRole => userRole.RoleId,
                        role => role.Id,
                        (userRole, role) => role.Name)
                    .Min())
                : users.OrderBy(user => Context.UserRoles
                    .Where(userRole => userRole.UserId == user.Id)
                    .Join(
                        Context.Roles.IgnoreQueryFilters().Where(role => !role.IsDeleted),
                        userRole => userRole.RoleId,
                        role => role.Id,
                        (userRole, role) => role.Name)
                    .Min()),
            "emailconfirmationlabel" => descending
                ? users.OrderByDescending(user => user.EmailConfirmed)
                : users.OrderBy(user => user.EmailConfirmed),
            "status" => descending
                ? users.OrderByDescending(user => user.IsDeleted).ThenByDescending(user => user.IsActive)
                : users.OrderBy(user => user.IsDeleted).ThenBy(user => user.IsActive),
            "createdatetimeat" => descending
                ? users.OrderByDescending(user => user.CreateDatetimeAt)
                : users.OrderBy(user => user.CreateDatetimeAt),
            _ => descending
                ? users.OrderByDescending(user => user.Id)
                : users.OrderBy(user => user.Id)
        };
    }

    public async Task<UserFormDto?> GetUserFormByIdAsync(string id)
    {
        var user = await Context.Users
            .AsNoTracking()
            .IgnoreQueryFilters()
            .Where(item => item.Id == id)
            .Select(item => new UserProjection
            {
                Id = item.Id,
                UserName = item.UserName ?? string.Empty,
                Email = item.Email ?? string.Empty,
                IsEmailConfirmed = item.EmailConfirmed,
                IsActive = item.IsActive,
                IsDeleted = item.IsDeleted,
                LastLoginAt = item.LastLoginAt,
                CreateDatetimeAt = item.CreateDatetimeAt,
                BuyerProfileId = item.BuyerProfile != null && !item.BuyerProfile.IsDeleted
                    ? item.BuyerProfile.Id
                    : null,
                HasBuyerProfile = item.BuyerProfile != null && !item.BuyerProfile.IsDeleted,
                BuyerProfileFirstName = item.BuyerProfile != null && !item.BuyerProfile.IsDeleted
                    ? item.BuyerProfile.FirstName
                    : string.Empty,
                BuyerProfileMiddleName = item.BuyerProfile != null && !item.BuyerProfile.IsDeleted
                    ? item.BuyerProfile.MiddleName
                    : string.Empty,
                BuyerProfileLastName = item.BuyerProfile != null && !item.BuyerProfile.IsDeleted
                    ? item.BuyerProfile.LastName
                    : string.Empty
            })
            .FirstOrDefaultAsync();

        if (user is null)
        {
            return null;
        }

        var rolesByUserId = await GetRolesByUserIdsAsync([user.Id]);
        return MapUserFormDto(user, GetRolesForUser(rolesByUserId, user.Id));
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
            .Where(item => item.Id == id)
            .Select(item => new
            {
                item.Id,
                UserName = item.UserName ?? string.Empty,
                Email = item.Email ?? string.Empty
            })
            .FirstOrDefaultAsync();

        if (user is null)
        {
            return null;
        }

        var rolesByUserId = await GetRolesByUserIdsAsync([user.Id]);

        return new UserRolesDto
        {
            Id = user.Id,
            UserName = user.UserName,
            Email = user.Email,
            Roles = GetRolesForUser(rolesByUserId, user.Id)
        };
    }

    public async Task<UserFormDto> CreateUserAsync(CreateUserRequest request)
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

        return await GetUserFormByIdAsync(user.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac utworzonego uzytkownika.");
    }

    public async Task<UserFormDto?> UpdateUserAsync(UpdateUserRequest request)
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

        return await GetUserFormByIdAsync(user.Id);
    }

    public async Task<UserFormDto?> UpdateUserRolesAsync(UpdateUserRolesRequest request)
    {
        var user = await Context.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == request.Id);
        if (user is null)
        {
            return null;
        }

        var requestedRoles = RoleNames.NormalizeAssignedRoles(request.Roles).ToList();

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

        return await GetUserFormByIdAsync(user.Id);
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

    private async Task<Dictionary<string, List<string>>> GetRolesByUserIdsAsync(IList<string> userIds)
    {
        if (userIds.Count == 0)
        {
            return new Dictionary<string, List<string>>();
        }

        var roles = await Context.UserRoles
            .AsNoTracking()
            .Join(
                Context.Roles.IgnoreQueryFilters().AsNoTracking().Where(role => !role.IsDeleted),
                userRole => userRole.RoleId,
                role => role.Id,
                (userRole, role) => new
                {
                    userRole.UserId,
                    RoleName = role.Name ?? string.Empty
                })
            .Where(item => userIds.Contains(item.UserId) && item.RoleName != string.Empty)
            .ToListAsync();

        return roles
            .GroupBy(item => item.UserId)
            .ToDictionary(
                group => group.Key,
                group => group
                    .Select(item => item.RoleName)
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .OrderBy(role => role)
                    .ToList());
    }

    private static List<string> GetRolesForUser(
        IReadOnlyDictionary<string, List<string>> rolesByUserId,
        string userId)
    {
        return rolesByUserId.TryGetValue(userId, out var roles) ? roles : [];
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

    private static UserListItemDto MapUserListItemDto(UserProjection user, IList<string> roles)
    {
        return new UserListItemDto
        {
            Id = user.Id,
            UserName = user.UserName,
            Email = user.Email,
            RolesLabel = GetRolesLabel(roles),
            IsEmailConfirmed = user.IsEmailConfirmed,
            EmailConfirmationLabel = user.IsEmailConfirmed ? "Potwierdzony" : "Niepotwierdzony",
            IsActive = user.IsActive,
            ActiveLabel = user.IsActive ? "Aktywny" : "Nieaktywny",
            IsDeleted = user.IsDeleted,
            StatusLabel = GetStatusLabel(user.IsDeleted, user.IsActive),
            LastLoginAt = user.LastLoginAt,
            CreateDatetimeAt = user.CreateDatetimeAt,
            BuyerProfileId = user.BuyerProfileId,
            HasBuyerProfile = user.HasBuyerProfile,
            BuyerProfileFullName = BuildBuyerProfileFullName(user)
        };
    }

    private static UserFormDto MapUserFormDto(UserProjection user, IList<string> roles)
    {
        return new UserFormDto
        {
            Id = user.Id,
            UserName = user.UserName,
            Email = user.Email,
            Roles = roles,
            RolesLabel = GetRolesLabel(roles),
            IsEmailConfirmed = user.IsEmailConfirmed,
            EmailConfirmationLabel = user.IsEmailConfirmed ? "Potwierdzony" : "Niepotwierdzony",
            IsActive = user.IsActive,
            ActiveLabel = user.IsActive ? "Aktywny" : "Nieaktywny",
            IsDeleted = user.IsDeleted,
            StatusLabel = GetStatusLabel(user.IsDeleted, user.IsActive),
            LastLoginAt = user.LastLoginAt,
            CreateDatetimeAt = user.CreateDatetimeAt,
            BuyerProfileId = user.BuyerProfileId,
            HasBuyerProfile = user.HasBuyerProfile,
            BuyerProfileFullName = BuildBuyerProfileFullName(user)
        };
    }

    // private static UserDto MapUserDto(User user, IList<string> roles)
    // {
    //     var orderedRoles = roles.OrderBy(role => role).ToList();
    //
    //     return new UserDto
    //     {
    //         Id = user.Id,
    //         UserName = user.UserName ?? string.Empty,
    //         Email = user.Email ?? string.Empty,
    //         Roles = orderedRoles,
    //         RolesLabel = orderedRoles.Count == 0 ? "Brak ról" : string.Join(", ", orderedRoles),
    //         IsEmailConfirmed = user.EmailConfirmed,
    //         EmailConfirmationLabel = user.EmailConfirmed ? "Potwierdzony" : "Niepotwierdzony",
    //         IsActive = user.IsActive,
    //         ActiveLabel = user.IsActive ? "Aktywny" : "Nieaktywny",
    //         IsDeleted = user.IsDeleted,
    //         StatusLabel = GetStatusLabel(user),
    //         LastLoginAt = user.LastLoginAt,
    //         CreateDatetimeAt = user.CreateDatetimeAt,
    //         BuyerProfileId = user.BuyerProfile?.Id,
    //         HasBuyerProfile = user.BuyerProfile is not null && !user.BuyerProfile.IsDeleted,
    //         BuyerProfileFullName = BuildBuyerProfileFullName(user.BuyerProfile)
    //     };
    // }

    private static string GetRolesLabel(IList<string> roles)
    {
        return roles.Count == 0 ? "Brak ról" : string.Join(", ", roles);
    }

    private static string GetStatusLabel(bool isDeleted, bool isActive)
    {
        if (isDeleted)
        {
            return "Usunięty";
        }

        return isActive ? "Aktywny" : "Nieaktywny";
    }

    private static string BuildBuyerProfileFullName(UserProjection user)
    {
        if (!user.HasBuyerProfile)
        {
            return string.Empty;
        }

        return string.Join(
            " ",
            new[] { user.BuyerProfileFirstName, user.BuyerProfileMiddleName, user.BuyerProfileLastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value.Trim()));
    }

    private sealed class UserProjection
    {
        public string Id { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public bool IsEmailConfirmed { get; set; }
        public bool IsActive { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? LastLoginAt { get; set; }
        public DateTime CreateDatetimeAt { get; set; }
        public int? BuyerProfileId { get; set; }
        public bool HasBuyerProfile { get; set; }
        public string BuyerProfileFirstName { get; set; } = string.Empty;
        public string BuyerProfileMiddleName { get; set; } = string.Empty;
        public string BuyerProfileLastName { get; set; } = string.Empty;
    }
}
