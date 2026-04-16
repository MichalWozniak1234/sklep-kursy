using System.Security.Cryptography;
using System.Text;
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
        public UserService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<UserDto>> GetAllUsers(bool includeDeleted = false)
        {
            var users = await _context.Users
                .AsNoTracking()
                .Where(user => includeDeleted || !user.IsDeleted)
                .Include(user => user.BuyerProfile)
                .OrderBy(user => user.UserName)
                .ToListAsync();

            return users.Select(MapUserDto).ToList();
        }

        public async Task<UserDto?> GetUser(int id)
        {
            var user = await _context.Users
                .AsNoTracking()
                .Include(item => item.BuyerProfile)
                .FirstOrDefaultAsync(item => item.Id == id);

            return user is null ? null : MapUserDto(user);
        }

        public async Task CreateUser(CreateUserRequest request)
        {
            var userName = request.UserName.Trim();
            var email = request.Email.Trim();

            ValidatePassword(request.Password);
            await EnsureUniqueUserData(userName, email);

            var user = new User
            {
                UserName = userName,
                Email = email,
                PasswordHash = HashPassword(request.Password),
                IsEmailConfirmed = request.IsEmailConfirmed,
                IsActive = request.IsActive,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateUser(UpdateUserRequest request)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(item => item.Id == request.Id);

            if (user is null)
            {
                return;
            }

            var userName = request.UserName.Trim();
            var email = request.Email.Trim();

            await EnsureUniqueUserData(userName, email, user.Id);

            user.UserName = userName;
            user.Email = email;
            user.IsEmailConfirmed = request.IsEmailConfirmed;
            user.IsActive = request.IsActive;
            user.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task SetPassword(SetUserPasswordRequest request)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(item => item.Id == request.Id);

            if (user is null)
            {
                return;
            }

            if (request.NewPassword != request.ConfirmPassword)
            {
                throw new InvalidOperationException("Hasła nie są takie same.");
            }

            ValidatePassword(request.NewPassword);

            user.PasswordHash = HashPassword(request.NewPassword);
            user.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task ActivateUser(int id)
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
            await _context.SaveChangesAsync();
        }

        public async Task DeactivateUser(int id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id);
            if (user is null)
            {
                return;
            }

            user.IsActive = false;
            user.EditDatetimeAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        public async Task ConfirmEmail(int id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id);
            if (user is null)
            {
                return;
            }

            user.IsEmailConfirmed = true;
            user.EditDatetimeAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        public async Task UnconfirmEmail(int id)
        {
            var user = await _context.Users.FirstOrDefaultAsync(item => item.Id == id);
            if (user is null)
            {
                return;
            }

            user.IsEmailConfirmed = false;
            user.EditDatetimeAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        public async Task DeleteUser(int id)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(item => item.Id == id && !item.IsDeleted);

            if (user is null)
            {
                return;
            }

            user.IsDeleted = true;
            user.IsActive = false;
            user.DeleteDatetimeAt = DateTime.UtcNow;
            user.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task RestoreUser(int id)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(item => item.Id == id && item.IsDeleted);

            if (user is null)
            {
                return;
            }

            user.IsDeleted = false;
            user.IsActive = true;
            user.DeleteDatetimeAt = null;
            user.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        private async Task EnsureUniqueUserData(string userName, string email, int? currentUserId = null)
        {
            var normalizedUserName = userName.ToUpperInvariant();
            var normalizedEmail = email.ToUpperInvariant();

            var userNameExists = await _context.Users.AnyAsync(user =>
                user.UserName.ToUpper() == normalizedUserName &&
                (!currentUserId.HasValue || user.Id != currentUserId.Value));

            if (userNameExists)
            {
                throw new InvalidOperationException("Podana nazwa użytkownika już istnieje.");
            }

            var emailExists = await _context.Users.AnyAsync(user =>
                user.Email.ToUpper() == normalizedEmail &&
                (!currentUserId.HasValue || user.Id != currentUserId.Value));

            if (emailExists)
            {
                throw new InvalidOperationException("Podany adres e-mail już istnieje.");
            }
        }

        private static void ValidatePassword(string password)
        {
            if (string.IsNullOrWhiteSpace(password) || password.Length < 8)
            {
                throw new InvalidOperationException("Hasło musi mieć co najmniej 8 znaków.");
            }

            if (!password.Any(char.IsLetter))
            {
                throw new InvalidOperationException("Hasło musi zawierać co najmniej jedną literę.");
            }

            if (!password.Any(char.IsDigit))
            {
                throw new InvalidOperationException("Hasło musi zawierać co najmniej jedną cyfrę.");
            }
        }

        private static string HashPassword(string password)
        {
            const int iterations = 100_000;
            var salt = RandomNumberGenerator.GetBytes(16);
            var hash = Rfc2898DeriveBytes.Pbkdf2(
                Encoding.UTF8.GetBytes(password),
                salt,
                iterations,
                HashAlgorithmName.SHA256,
                32);

            return $"{iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(hash)}";
        }

        private static UserDto MapUserDto(User user)
        {
            return new UserDto
            {
                Id = user.Id,
                UserName = user.UserName,
                Email = user.Email,
                IsEmailConfirmed = user.IsEmailConfirmed,
                EmailConfirmationLabel = user.IsEmailConfirmed ? "Potwierdzony" : "Niepotwierdzony",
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
