using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Users;
using Sklep.Models.Requests.Users;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class UserService : BaseService, IUserService
    {
        private readonly UserManager<User> _userManager;
        private readonly RoleManager<IdentityRole<string>> _roleManager;

        public UserService(
            SklepDbContext context,
            UserManager<User> userManager,
            RoleManager<IdentityRole<string>> roleManager)
            : base(context)
        {
            _userManager = userManager;
            _roleManager = roleManager;
        }

        public async Task<IList<UserDto>> GetAllUsers(bool includeDeleted = false)
        {
            var users = await _context.Users
                .AsNoTracking()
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

        public async Task<UserDto?> GetUser(string id)
        {
            var user = await _context.Users
                .AsNoTracking()
                .Include(item => item.BuyerProfile)
                .FirstOrDefaultAsync(item => item.Id == id);

            if (user is null)
            {
                return null;
            }

            var roles = await _userManager.GetRolesAsync(user);
            return MapUserDto(user, roles);
        }

        public async Task<IList<string>> GetAvailableRoles()
        {
            return await _roleManager.Roles
                .OrderBy(role => role.Name)
                .Select(role => role.Name!)
                .ToListAsync();
        }

        public async Task<UserRolesDto?> GetUserRoles(string id)
        {
            var user = await _context.Users
                .AsNoTracking()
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

        public async Task CreateUser(CreateUserRequest request)
        {
            var user = new User
            {
                Id = Guid.NewGuid().ToString(),
                UserName = request.UserName.Trim(),
                Email = request.Email.Trim(),
                EmailConfirmed = request.IsEmailConfirmed,
                IsActive = request.IsActive,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            var result = await _userManager.CreateAsync(user, request.Password);
            ThrowIfFailed(result);
        }

        public async Task UpdateUser(UpdateUserRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == request.Id);
            if (user is null)
            {
                return;
            }

            user.UserName = request.UserName.Trim();
            user.Email = request.Email.Trim();
            user.EmailConfirmed = request.IsEmailConfirmed;
            user.IsActive = request.IsActive;
            user.EditDatetimeAt = DateTime.UtcNow;

            var result = await _userManager.UpdateAsync(user);
            ThrowIfFailed(result);
        }

        public async Task UpdateUserRoles(UpdateUserRolesRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == request.Id);
            if (user is null)
            {
                return;
            }

            var requestedRoles = request.Roles
                .Where(role => !string.IsNullOrWhiteSpace(role))
                .Select(role => role.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            var availableRoles = await _roleManager.Roles
                .Select(role => role.Name!)
                .ToListAsync();

            var invalidRoles = requestedRoles
                .Except(availableRoles, StringComparer.OrdinalIgnoreCase)
                .ToList();

            if (invalidRoles.Count > 0)
            {
                throw new InvalidOperationException(
                    $"Nie istnieją role: {string.Join(", ", invalidRoles)}.");
            }

            var currentRoles = await _userManager.GetRolesAsync(user);
            var rolesToAdd = requestedRoles
                .Except(currentRoles, StringComparer.OrdinalIgnoreCase)
                .ToList();
            var rolesToRemove = currentRoles
                .Except(requestedRoles, StringComparer.OrdinalIgnoreCase)
                .ToList();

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
        }

        public async Task SetPassword(SetUserPasswordRequest request)
        {
            if (request.NewPassword != request.ConfirmPassword)
            {
                throw new InvalidOperationException("Hasła nie są takie same.");
            }

            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == request.Id);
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

            user.EditDatetimeAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);
        }

        public async Task ActivateUser(string id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id);
            if (user is null)
            {
                return;
            }

            if (user.IsDeleted)
            {
                throw new InvalidOperationException("Nie można aktywować usuniętego użytkownika. Najpierw go przywróć.");
            }

            user.IsActive = true;
            user.EditDatetimeAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);
        }

        public async Task DeactivateUser(string id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id);
            if (user is null)
            {
                return;
            }

            user.IsActive = false;
            user.EditDatetimeAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);
        }

        public async Task ConfirmEmail(string id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id);
            if (user is null)
            {
                return;
            }

            user.EmailConfirmed = true;
            user.EditDatetimeAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);
        }

        public async Task UnconfirmEmail(string id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id);
            if (user is null)
            {
                return;
            }

            user.EmailConfirmed = false;
            user.EditDatetimeAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);
        }

        public async Task DeleteUser(string id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);
            if (user is null)
            {
                return;
            }

            user.IsDeleted = true;
            user.IsActive = false;
            user.DeleteDatetimeAt = DateTime.UtcNow;
            user.EditDatetimeAt = DateTime.UtcNow;
            await _userManager.UpdateAsync(user);
        }

        public async Task RestoreUser(string id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id && item.IsDeleted);
            if (user is null)
            {
                return;
            }

            user.IsDeleted = false;
            user.IsActive = true;
            user.DeleteDatetimeAt = null;
            user.EditDatetimeAt = DateTime.UtcNow;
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
}
