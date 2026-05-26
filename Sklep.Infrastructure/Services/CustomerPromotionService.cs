using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Students;

namespace Sklep.Infrastructure.Services;

public class CustomerPromotionService : ICustomerPromotionService
{
    private readonly SklepDbContext _context;
    private readonly UserManager<User> _userManager;
    private readonly IStudentEmailGenerator _studentEmailGenerator;

    public CustomerPromotionService(
        SklepDbContext context,
        UserManager<User> userManager,
        IStudentEmailGenerator studentEmailGenerator)
    {
        _context = context;
        _userManager = userManager;
        _studentEmailGenerator = studentEmailGenerator;
    }

    public async Task<CustomerPromotionResultDto> PromoteAfterPaidOrderAsync(int orderId)
    {
        var order = await _context.Orders
            .AsNoTracking()
            .Where(item => item.Id == orderId && !item.IsDeleted)
            .Select(item => new
            {
                item.Id,
                item.Status,
                item.UserId,
                CourseTitles = item.OrderItems
                    .Where(orderItem => !orderItem.IsDeleted)
                    .Select(orderItem => orderItem.CourseTitleSnapshot)
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (order is null || !IsSeatOccupyingStatus(order.Status))
        {
            return new CustomerPromotionResultDto();
        }

        var customerUser = await _userManager.FindByIdAsync(order.UserId);
        if (customerUser is null || customerUser.IsDeleted || !customerUser.IsActive)
        {
            return new CustomerPromotionResultDto();
        }

        var roles = await _userManager.GetRolesAsync(customerUser);
        if (roles.Contains(RoleNames.Admin) || roles.Contains(RoleNames.Employee))
        {
            return new CustomerPromotionResultDto();
        }

        var buyerProfile = await _context.BuyerProfiles
            .AsNoTracking()
            .FirstOrDefaultAsync(profile => profile.UserId == customerUser.Id && !profile.IsDeleted);

        if (buyerProfile is null)
        {
            return new CustomerPromotionResultDto();
        }

        var existingLinkedProfile = await _context.StudentProfiles
            .FirstOrDefaultAsync(profile =>
                profile.PortalCustomerUserId == customerUser.Id &&
                !profile.IsDeleted);

        if (existingLinkedProfile is not null)
        {
            return await BuildExistingLinkedResultAsync(
                existingLinkedProfile,
                buyerProfile,
                customerUser,
                order.CourseTitles);
        }

        var legacySameUserProfile = await _context.StudentProfiles
            .FirstOrDefaultAsync(profile =>
                profile.UserId == customerUser.Id &&
                profile.PortalCustomerUserId == null &&
                !profile.IsDeleted);

        if (legacySameUserProfile is not null)
        {
            return await MigrateLegacySameUserProfileAsync(
                legacySameUserProfile,
                buyerProfile,
                customerUser,
                order.CourseTitles);
        }

        return await CreateLinkedPortalStudentAccountAsync(
            customerUser,
            buyerProfile,
            order.CourseTitles);
    }

    private async Task<CustomerPromotionResultDto> BuildExistingLinkedResultAsync(
        StudentProfile studentProfile,
        BuyerProfile buyerProfile,
        User customerUser,
        IReadOnlyList<string> courseTitles)
    {
        if (string.IsNullOrWhiteSpace(studentProfile.InstitutionalEmail))
        {
            return await AssignInstitutionalCredentialsAsync(
                studentProfile,
                buyerProfile,
                customerUser,
                courseTitles,
                isNewProfile: false);
        }

        return new CustomerPromotionResultDto
        {
            StudentProfileId = studentProfile.Id,
            InstitutionalEmail = studentProfile.InstitutionalEmail,
            PortalLoginEmail = customerUser.Email ?? string.Empty,
            CourseTitles = courseTitles
        };
    }

    private async Task<CustomerPromotionResultDto> MigrateLegacySameUserProfileAsync(
        StudentProfile studentProfile,
        BuyerProfile buyerProfile,
        User customerUser,
        IReadOnlyList<string> courseTitles)
    {
        var institutionalEmail = string.IsNullOrWhiteSpace(studentProfile.InstitutionalEmail)
            ? await _studentEmailGenerator.GenerateUniqueInstitutionalEmailAsync(
                buyerProfile.FirstName,
                buyerProfile.LastName)
            : studentProfile.InstitutionalEmail.Trim();

        var temporaryPassword = TemporaryPasswordGenerator.Generate();
        var studentUser = await CreateStudentIdentityUserAsync(institutionalEmail, temporaryPassword);

        studentProfile.UserId = studentUser.Id;
        studentProfile.PortalCustomerUserId = customerUser.Id;
        studentProfile.InstitutionalEmail = institutionalEmail;
        await _context.SaveChangesAsync();

        if (await _userManager.IsInRoleAsync(customerUser, RoleNames.Student))
        {
            await _userManager.RemoveFromRoleAsync(customerUser, RoleNames.Student);
        }

        return new CustomerPromotionResultDto
        {
            WasPromoted = true,
            ShouldSendCredentialsEmail = true,
            StudentProfileId = studentProfile.Id,
            InstitutionalEmail = institutionalEmail,
            TemporaryPassword = temporaryPassword,
            FirstName = studentProfile.FirstName,
            LastName = studentProfile.LastName,
            DisplayName = $"{studentProfile.FirstName} {studentProfile.LastName}".Trim(),
            PortalLoginEmail = customerUser.Email ?? string.Empty,
            CourseTitles = courseTitles
        };
    }

    private async Task<CustomerPromotionResultDto> CreateLinkedPortalStudentAccountAsync(
        User customerUser,
        BuyerProfile buyerProfile,
        IReadOnlyList<string> courseTitles)
    {
        var institutionalEmail = await _studentEmailGenerator.GenerateUniqueInstitutionalEmailAsync(
            buyerProfile.FirstName,
            buyerProfile.LastName);
        var temporaryPassword = TemporaryPasswordGenerator.Generate();
        var studentNumber = await GeneratePortalStudentNumberAsync();
        var studentUser = await CreateStudentIdentityUserAsync(institutionalEmail, temporaryPassword);

        var studentProfile = new StudentProfile
        {
            UserId = studentUser.Id,
            PortalCustomerUserId = customerUser.Id,
            StudentNumber = studentNumber,
            InstitutionalEmail = institutionalEmail,
            FirstName = buyerProfile.FirstName.Trim(),
            MiddleName = buyerProfile.MiddleName.Trim(),
            LastName = buyerProfile.LastName.Trim(),
            Pesel = buyerProfile.Pesel.Trim(),
            BirthDate = buyerProfile.BirthDate,
            ContactPhoneNumber = buyerProfile.ContactPhoneNumber.Trim(),
            ContactEmail = string.IsNullOrWhiteSpace(buyerProfile.ContactEmail)
                ? customerUser.Email ?? string.Empty
                : buyerProfile.ContactEmail.Trim(),
            StudyMode = StudyMode.Online,
            Status = StudentStatus.Active,
            CurrentSemesterNumber = 1,
            Notes = "Profil utworzony automatycznie po opłaceniu zamówienia w portalu WWW — osobne konto studenckie powiązane z kontem Customer."
        };

        _context.StudentProfiles.Add(studentProfile);
        await _context.SaveChangesAsync();

        return new CustomerPromotionResultDto
        {
            WasPromoted = true,
            ShouldSendCredentialsEmail = true,
            StudentProfileId = studentProfile.Id,
            InstitutionalEmail = institutionalEmail,
            TemporaryPassword = temporaryPassword,
            FirstName = studentProfile.FirstName,
            LastName = studentProfile.LastName,
            DisplayName = $"{studentProfile.FirstName} {studentProfile.LastName}".Trim(),
            PortalLoginEmail = customerUser.Email ?? string.Empty,
            CourseTitles = courseTitles
        };
    }

    private async Task<User> CreateStudentIdentityUserAsync(string institutionalEmail, string temporaryPassword)
    {
        var existingUser = await _userManager.FindByEmailAsync(institutionalEmail);
        if (existingUser is not null && !existingUser.IsDeleted)
        {
            throw new InvalidOperationException(
                $"Konto studenckie z adresem {institutionalEmail} już istnieje w systemie.");
        }

        var studentUser = new User
        {
            Id = Guid.NewGuid().ToString(),
            UserName = institutionalEmail,
            Email = institutionalEmail,
            EmailConfirmed = true,
            IsActive = true
        };

        var createResult = await _userManager.CreateAsync(studentUser, temporaryPassword);
        ThrowIfFailed(createResult);

        var addRoleResult = await _userManager.AddToRoleAsync(studentUser, RoleNames.Student);
        ThrowIfFailed(addRoleResult);

        return studentUser;
    }

    private async Task<CustomerPromotionResultDto> AssignInstitutionalCredentialsAsync(
        StudentProfile studentProfile,
        BuyerProfile buyerProfile,
        User customerUser,
        IReadOnlyList<string> courseTitles,
        bool isNewProfile)
    {
        var institutionalEmail = await _studentEmailGenerator.GenerateUniqueInstitutionalEmailAsync(
            buyerProfile.FirstName,
            buyerProfile.LastName);
        var temporaryPassword = TemporaryPasswordGenerator.Generate();

        if (string.IsNullOrWhiteSpace(studentProfile.PortalCustomerUserId))
        {
            var studentUser = await CreateStudentIdentityUserAsync(institutionalEmail, temporaryPassword);
            studentProfile.UserId = studentUser.Id;
            studentProfile.PortalCustomerUserId = customerUser.Id;

            if (await _userManager.IsInRoleAsync(customerUser, RoleNames.Student))
            {
                await _userManager.RemoveFromRoleAsync(customerUser, RoleNames.Student);
            }
        }
        else
        {
            var studentUser = await _userManager.FindByIdAsync(studentProfile.UserId);
            if (studentUser is null || studentUser.IsDeleted)
            {
                studentUser = await CreateStudentIdentityUserAsync(institutionalEmail, temporaryPassword);
                studentProfile.UserId = studentUser.Id;
            }
            else
            {
                var resetToken = await _userManager.GeneratePasswordResetTokenAsync(studentUser);
                var resetResult = await _userManager.ResetPasswordAsync(studentUser, resetToken, temporaryPassword);
                ThrowIfFailed(resetResult);
            }
        }

        studentProfile.InstitutionalEmail = institutionalEmail;
        await _context.SaveChangesAsync();

        return new CustomerPromotionResultDto
        {
            WasPromoted = isNewProfile,
            ShouldSendCredentialsEmail = true,
            StudentProfileId = studentProfile.Id,
            InstitutionalEmail = institutionalEmail,
            TemporaryPassword = temporaryPassword,
            FirstName = studentProfile.FirstName,
            LastName = studentProfile.LastName,
            DisplayName = $"{studentProfile.FirstName} {studentProfile.LastName}".Trim(),
            PortalLoginEmail = customerUser.Email ?? string.Empty,
            CourseTitles = courseTitles
        };
    }

    private async Task<string> GeneratePortalStudentNumberAsync()
    {
        var year = DateTime.UtcNow.Year;
        var prefix = $"P-{year}-";

        var latestNumber = await _context.StudentProfiles
            .AsNoTracking()
            .Where(profile => profile.StudentNumber.StartsWith(prefix))
            .OrderByDescending(profile => profile.StudentNumber)
            .Select(profile => profile.StudentNumber)
            .FirstOrDefaultAsync();

        if (string.IsNullOrWhiteSpace(latestNumber))
        {
            return $"{prefix}0001";
        }

        var suffix = latestNumber[prefix.Length..];
        if (!int.TryParse(suffix, out var sequence))
        {
            sequence = await _context.StudentProfiles.AsNoTracking().CountAsync();
        }

        return $"{prefix}{(sequence + 1):D4}";
    }

    private static bool IsSeatOccupyingStatus(OrderStatus status)
    {
        return status is OrderStatus.Paid or OrderStatus.Completed;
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
