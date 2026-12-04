using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Security;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Auth;
using Sklep.Models.Requests.Auth;

namespace Sklep.Infrastructure.Repositories;

public class AuthRepository : IAuthRepository
{
    private readonly SklepDbContext _context;
    private readonly UserManager<User> _userManager;
    private readonly ISecurityLogService _securityLogService;

    public AuthRepository(
        SklepDbContext context,
        UserManager<User> userManager,
        ISecurityLogService securityLogService)
    {
        _context = context;
        _userManager = userManager;
        _securityLogService = securityLogService;
    }

    public async Task<CurrentUserDto> RegisterAsync(RegisterRequest request)
    {
        if (request.Password != request.ConfirmPassword)
        {
            throw new InvalidOperationException("Hasła nie są takie same.");
        }

        var email = request.Email.Trim();
        var userName = email;

        await using var transaction = await _context.Database.BeginTransactionAsync();

        var user = new User
        {
            Id = Guid.NewGuid().ToString(),
            UserName = userName,
            Email = email,
            IsActive = true
        };

        var createResult = await _userManager.CreateAsync(user, request.Password);
        ThrowIfFailed(createResult);

        var roleResult = await _userManager.AddToRoleAsync(user, RoleNames.Customer);
        ThrowIfFailed(roleResult);

        await transaction.CommitAsync();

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

            throw new InvalidOperationException("Nieprawidłowy adres e-mail lub hasło.");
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

            throw new InvalidOperationException("Nieprawidłowy adres e-mail lub hasło.");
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

    public async Task<MobileLoginTicketDto> CreateMobileLoginTicketAsync(
        string userId,
        MobileLoginTicketRequest request)
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user is null || user.IsDeleted || !user.IsActive)
        {
            throw new InvalidOperationException("Nieprawidłowy użytkownik.");
        }

        if (string.IsNullOrWhiteSpace(request.State))
        {
            throw new InvalidOperationException("Brak parametru state.");
        }

        if (string.IsNullOrWhiteSpace(request.CodeChallenge))
        {
            throw new InvalidOperationException("Brak parametru code_challenge.");
        }

        if (!IsAllowedMobileRedirectUri(request.RedirectUri))
        {
            throw new InvalidOperationException("Nieprawidłowy redirect_uri.");
        }

        var code = CreateUrlSafeToken(32);
        var now = DateTime.UtcNow;
        var ticket = new MobileLoginTicket
        {
            CodeHash = Sha256Base64Url(code),
            UserId = userId,
            State = request.State.Trim(),
            CodeChallenge = request.CodeChallenge.Trim(),
            RedirectUri = request.RedirectUri.Trim(),
            CreatedAtUtc = now,
            ExpiresAtUtc = now.AddSeconds(60)
        };

        _context.MobileLoginTickets.Add(ticket);
        await _context.SaveChangesAsync();

        return new MobileLoginTicketDto
        {
            Code = code,
            State = ticket.State,
            RedirectUri = ticket.RedirectUri,
            ExpiresAtUtc = ticket.ExpiresAtUtc
        };
    }

    public async Task<CurrentUserDto?> ConsumeMobileLoginTicketAsync(MobileLoginExchangeRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Code) || string.IsNullOrWhiteSpace(request.CodeVerifier))
        {
            return null;
        }

        var codeHash = Sha256Base64Url(request.Code.Trim());
        var now = DateTime.UtcNow;
        var ticket = await _context.MobileLoginTickets
            .FirstOrDefaultAsync(item => item.CodeHash == codeHash);

        if (ticket is null || ticket.UsedAtUtc is not null || ticket.ExpiresAtUtc < now)
        {
            return null;
        }

        var challenge = Sha256Base64Url(request.CodeVerifier.Trim());
        var expectedChallengeBytes = Encoding.UTF8.GetBytes(ticket.CodeChallenge);
        var actualChallengeBytes = Encoding.UTF8.GetBytes(challenge);
        if (expectedChallengeBytes.Length != actualChallengeBytes.Length
            || !CryptographicOperations.FixedTimeEquals(expectedChallengeBytes, actualChallengeBytes))
        {
            return null;
        }

        ticket.UsedAtUtc = now;
        await _context.SaveChangesAsync();

        return await GetCurrentUserAsync(ticket.UserId);
    }

    public async Task<IssuedRefreshTokenDto> IssueRefreshTokenAsync(
        string userId,
        int absoluteLifetimeDays,
        int idleTimeoutMinutes)
    {
        var now = DateTime.UtcNow;
        var plainToken = CreateUrlSafeToken(48);
        var entity = new RefreshToken
        {
            TokenHash = Sha256Base64Url(plainToken),
            UserId = userId,
            CreatedAtUtc = now,
            ExpiresAtUtc = now.AddDays(absoluteLifetimeDays),
            IdleExpiresAtUtc = now.AddMinutes(idleTimeoutMinutes)
        };

        _context.RefreshTokens.Add(entity);
        await _context.SaveChangesAsync();

        return new IssuedRefreshTokenDto
        {
            Token = plainToken,
            ExpiresAtUtc = entity.ExpiresAtUtc,
            IdleExpiresAtUtc = entity.IdleExpiresAtUtc
        };
    }

    public async Task<RotatedRefreshTokenDto?> RotateRefreshTokenAsync(
        string refreshToken,
        int absoluteLifetimeDays,
        int idleTimeoutMinutes)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return null;
        }

        var tokenHash = Sha256Base64Url(refreshToken.Trim());
        var now = DateTime.UtcNow;
        var entity = await _context.RefreshTokens
            .FirstOrDefaultAsync(item =>
                item.TokenHash == tokenHash &&
                item.RevokedAtUtc == null);

        if (entity is null || entity.ExpiresAtUtc < now || entity.IdleExpiresAtUtc < now)
        {
            return null;
        }

        entity.RevokedAtUtc = now;
        var plainReplacement = CreateUrlSafeToken(48);
        var replacement = new RefreshToken
        {
            TokenHash = Sha256Base64Url(plainReplacement),
            UserId = entity.UserId,
            CreatedAtUtc = now,
            ExpiresAtUtc = entity.ExpiresAtUtc,
            IdleExpiresAtUtc = now.AddMinutes(idleTimeoutMinutes)
        };

        _context.RefreshTokens.Add(replacement);
        await _context.SaveChangesAsync();

        return new RotatedRefreshTokenDto
        {
            UserId = entity.UserId,
            Token = plainReplacement,
            ExpiresAtUtc = replacement.ExpiresAtUtc,
            IdleExpiresAtUtc = replacement.IdleExpiresAtUtc
        };
    }

    public async Task RevokeRefreshTokenAsync(string refreshToken)
    {
        if (string.IsNullOrWhiteSpace(refreshToken))
        {
            return;
        }

        var tokenHash = Sha256Base64Url(refreshToken.Trim());
        var entity = await _context.RefreshTokens
            .FirstOrDefaultAsync(item => item.TokenHash == tokenHash && item.RevokedAtUtc == null);

        if (entity is null)
        {
            return;
        }

        entity.RevokedAtUtc = DateTime.UtcNow;
        await _context.SaveChangesAsync();
    }

    public async Task RevokeAllRefreshTokensAsync(string userId)
    {
        var now = DateTime.UtcNow;
        var activeTokens = await _context.RefreshTokens
            .Where(item => item.UserId == userId && item.RevokedAtUtc == null)
            .ToListAsync();

        if (activeTokens.Count == 0)
        {
            return;
        }

        foreach (var token in activeTokens)
        {
            token.RevokedAtUtc = now;
        }

        await _context.SaveChangesAsync();
    }

    public async Task ChangePasswordAsync(string userId, ChangePasswordRequest request)
    {
        if (request.NewPassword != request.ConfirmNewPassword)
        {
            throw new InvalidOperationException("Hasła nie są takie same.");
        }

        var user = await _userManager.FindByIdAsync(userId);
        if (user is null || user.IsDeleted || !user.IsActive)
        {
            throw new InvalidOperationException("Nieprawidłowy użytkownik.");
        }

        var result = await _userManager.ChangePasswordAsync(
            user,
            request.CurrentPassword,
            request.NewPassword);
        ThrowIfFailed(result);
        await RevokeAllRefreshTokensAsync(userId);
    }

    private async Task<User?> FindByLogin(string login)
    {
        if (string.IsNullOrWhiteSpace(login))
        {
            return null;
        }

        var normalizedLogin = login.Trim();
        var byEmail = await _userManager.FindByEmailAsync(normalizedLogin);
        if (byEmail is not null)
        {
            return byEmail;
        }

        return await _userManager.FindByNameAsync(normalizedLogin);
    }

    private static bool IsAllowedMobileRedirectUri(string redirectUri)
    {
        if (string.IsNullOrWhiteSpace(redirectUri))
        {
            return false;
        }

        if (!Uri.TryCreate(redirectUri.Trim(), UriKind.Absolute, out var uri))
        {
            return false;
        }

        if (string.Equals(uri.Scheme, "sklepkursy", StringComparison.OrdinalIgnoreCase)
            && string.Equals(uri.Host, "auth", StringComparison.OrdinalIgnoreCase)
            && string.Equals(uri.AbsolutePath, "/callback", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        if ((string.Equals(uri.Scheme, "exp", StringComparison.OrdinalIgnoreCase)
                || string.Equals(uri.Scheme, "exps", StringComparison.OrdinalIgnoreCase))
            && uri.AbsoluteUri.Contains("/--/auth/callback", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        return string.Equals(
            redirectUri.Trim(),
            "sklepkursy://auth/callback",
            StringComparison.OrdinalIgnoreCase);
    }

    private static string CreateUrlSafeToken(int byteCount)
    {
        var bytes = RandomNumberGenerator.GetBytes(byteCount);
        return Base64UrlEncode(bytes);
    }

    private static string Sha256Base64Url(string value)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(value));
        return Base64UrlEncode(bytes);
    }

    private static string Base64UrlEncode(byte[] bytes)
    {
        return Convert.ToBase64String(bytes)
            .TrimEnd('=')
            .Replace('+', '-')
            .Replace('/', '_');
    }

    private async Task<CurrentUserDto> MapCurrentUser(User user)
    {
        var roles = await _userManager.GetRolesAsync(user);
        var profile = await _userManager.Users
            .AsNoTracking()
            .Where(item => item.Id == user.Id)
            .Select(item => new
            {
                BuyerProfileId = item.BuyerProfile == null ? null : (int?)item.BuyerProfile.Id,
                BuyerFirstName = item.BuyerProfile == null ? null : item.BuyerProfile.FirstName,
                BuyerLastName = item.BuyerProfile == null ? null : item.BuyerProfile.LastName,
                StudentProfileId = item.StudentProfile == null ? null : (int?)item.StudentProfile.Id,
                StudentFirstName = item.StudentProfile == null ? null : item.StudentProfile.FirstName,
                StudentLastName = item.StudentProfile == null ? null : item.StudentProfile.LastName,
                InstitutionalEmail = item.StudentProfile == null ? null : item.StudentProfile.InstitutionalEmail,
                LinkedPortalStudentProfileId = item.PortalLinkedStudentProfiles
                    .Where(studentProfile => !studentProfile.IsDeleted)
                    .Select(studentProfile => (int?)studentProfile.Id)
                    .FirstOrDefault(),
                LinkedPortalStudentFirstName = item.PortalLinkedStudentProfiles
                    .Where(studentProfile => !studentProfile.IsDeleted)
                    .Select(studentProfile => studentProfile.FirstName)
                    .FirstOrDefault(),
                LinkedPortalStudentLastName = item.PortalLinkedStudentProfiles
                    .Where(studentProfile => !studentProfile.IsDeleted)
                    .Select(studentProfile => studentProfile.LastName)
                    .FirstOrDefault(),
                LinkedPortalInstitutionalEmail = item.PortalLinkedStudentProfiles
                    .Where(studentProfile => !studentProfile.IsDeleted)
                    .Select(studentProfile => studentProfile.InstitutionalEmail)
                    .FirstOrDefault(),
                WorkerId = item.WorkerProfile == null || item.WorkerProfile.IsDeleted
                    ? null
                    : (int?)item.WorkerProfile.Id,
                WorkerFirstName = item.WorkerProfile == null || item.WorkerProfile.IsDeleted
                    ? null
                    : item.WorkerProfile.FirstName,
                WorkerLastName = item.WorkerProfile == null || item.WorkerProfile.IsDeleted
                    ? null
                    : item.WorkerProfile.LastName,
                WorkerInstitutionalEmail = item.WorkerProfile == null || item.WorkerProfile.IsDeleted
                    ? null
                    : item.WorkerProfile.InstitutionalEmail,
                LecturerId = item.WorkerProfile == null ||
                             item.WorkerProfile.IsDeleted ||
                             item.WorkerProfile.LecturerProfile == null ||
                             item.WorkerProfile.LecturerProfile.IsDeleted
                    ? null
                    : (int?)item.WorkerProfile.LecturerProfile.Id
            })
            .FirstOrDefaultAsync();

        var hasOwnStudentProfile = profile?.StudentProfileId is not null;
        var hasLinkedPortalStudent = profile?.LinkedPortalStudentProfileId is not null;
        var hasWorkerProfile = profile?.WorkerId is not null;
        var hasLecturerProfile = profile?.LecturerId is not null;
        var studentProfileId = profile?.StudentProfileId ?? profile?.LinkedPortalStudentProfileId;
        var institutionalEmail = hasOwnStudentProfile
            ? profile?.InstitutionalEmail
            : hasWorkerProfile
                ? profile?.WorkerInstitutionalEmail
                : profile?.LinkedPortalInstitutionalEmail;
        var studentFirstName = profile?.StudentFirstName ?? profile?.LinkedPortalStudentFirstName;
        var studentLastName = profile?.StudentLastName ?? profile?.LinkedPortalStudentLastName;

        var displayName = hasOwnStudentProfile
            ? BuildDisplayName(studentFirstName, studentLastName, user.UserName, user.Email)
            : hasWorkerProfile
                ? BuildDisplayName(profile?.WorkerFirstName, profile?.WorkerLastName, user.UserName, user.Email)
                : BuildDisplayName(profile?.BuyerFirstName, profile?.BuyerLastName, user.UserName, user.Email);

        var portalFunctions = await LoadPortalFunctionsAsync(user.Id);

        return new CurrentUserDto
        {
            Id = user.Id,
            UserName = user.UserName ?? string.Empty,
            Email = user.Email ?? string.Empty,
            PortalZone = ResolvePortalZone(roles, hasOwnStudentProfile),
            IsEmailConfirmed = user.EmailConfirmed,
            IsActive = user.IsActive,
            Roles = roles.ToList(),
            BuyerProfileId = profile?.BuyerProfileId,
            HasBuyerProfile = profile?.BuyerProfileId is not null,
            StudentProfileId = studentProfileId,
            HasStudentProfile = hasOwnStudentProfile || hasLinkedPortalStudent,
            HasLinkedPortalStudentAccount = hasLinkedPortalStudent,
            WorkerId = profile?.WorkerId,
            HasWorkerProfile = hasWorkerProfile,
            LecturerId = profile?.LecturerId,
            HasLecturerProfile = hasLecturerProfile,
            InstitutionalEmail = institutionalEmail ?? string.Empty,
            DisplayName = displayName,
            PortalFunctions = portalFunctions
        };
    }

    private async Task<IList<string>> LoadPortalFunctionsAsync(string userId)
    {
        return await _context.WorkerPortalFunctions
            .AsNoTracking()
            .Where(item => item.Worker != null && item.Worker.UserId == userId && !item.Worker.IsDeleted)
            .Where(item => !item.IsDeleted && item.PortalFunction != null && !item.PortalFunction.IsDeleted)
            .Select(item => item.PortalFunction!.Code)
            .Distinct()
            .ToListAsync();
    }

    private static string ResolvePortalZone(IList<string> roles, bool hasOwnStudentProfile)
    {
        if (hasOwnStudentProfile || roles.Contains(RoleNames.Student))
        {
            return PortalZoneNames.Student;
        }

        if (roles.Contains(RoleNames.Admin))
        {
            return PortalZoneNames.Admin;
        }

        if (roles.Contains(RoleNames.Employee))
        {
            return PortalZoneNames.Employee;
        }

        if (roles.Contains(RoleNames.Customer))
        {
            return PortalZoneNames.Customer;
        }

        return PortalZoneNames.Public;
    }

    private static string BuildDisplayName(
        string? firstName,
        string? lastName,
        string? userName,
        string? email)
    {
        var fullName = string.Join(
            " ",
            new[] { firstName, lastName }
                .Where(value => !string.IsNullOrWhiteSpace(value))
                .Select(value => value!.Trim()));

        if (!string.IsNullOrWhiteSpace(fullName))
        {
            return fullName;
        }

        if (!string.IsNullOrWhiteSpace(userName))
        {
            return userName;
        }

        return email ?? string.Empty;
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
