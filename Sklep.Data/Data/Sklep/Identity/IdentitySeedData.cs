using Microsoft.AspNetCore.Identity;

namespace Sklep.Data.Data.Sklep.Identity;

public static class IdentitySeedData
{
    public static async Task InitializeAsync(UserManager<User> userManager, RoleManager<Role> roleManager)
    {
        await EnsureRoleAsync(roleManager, RoleNames.Admin);
        await EnsureRoleAsync(roleManager, RoleNames.Employee);
        await EnsureRoleAsync(roleManager, RoleNames.BackofficeOperator);
        await EnsureRoleAsync(roleManager, RoleNames.Kadry);
        await EnsureRoleAsync(roleManager, RoleNames.Customer);
        await EnsureRoleAsync(roleManager, RoleNames.Student);

        await EnsureUserAsync(userManager, RoleNames.Admin, "admin@sklep.local", "Admin1234");
        await EnsureUserWithRolesAsync(
            userManager,
            ["Employee", RoleNames.BackofficeOperator],
            "employee@sklep.local",
            "Employee1234");
        await EnsureUserWithRolesAsync(
            userManager,
            [RoleNames.Employee, RoleNames.Kadry],
            "kadry@sklep.local",
            "Kadry1234");
    }

    private static async Task EnsureRoleAsync(RoleManager<Role> roleManager, string roleName)
    {
        if (await roleManager.RoleExistsAsync(roleName))
        {
            return;
        }

        var result = await roleManager.CreateAsync(new Role
        {
            Id = Guid.NewGuid().ToString(),
            Name = roleName,
            NormalizedName = roleName.ToUpperInvariant(),
            CreateDatetimeAt = DateTime.UtcNow
        });

        ThrowIfFailed(result);
    }

    private static async Task EnsureUserAsync(
        UserManager<User> userManager,
        string roleName,
        string email,
        string password)
    {
        var normalizedEmail = email.Trim();
        var user = await userManager.FindByEmailAsync(normalizedEmail)
                   ?? await userManager.FindByNameAsync(normalizedEmail);

        if (user is null)
        {
            user = new User
            {
                Id = Guid.NewGuid().ToString(),
                UserName = normalizedEmail,
                Email = normalizedEmail,
                EmailConfirmed = true,
                IsActive = true,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            var createResult = await userManager.CreateAsync(user, password);
            ThrowIfFailed(createResult);
        }
        else if (!string.Equals(user.UserName, normalizedEmail, StringComparison.OrdinalIgnoreCase)
                 || !string.Equals(user.Email, normalizedEmail, StringComparison.OrdinalIgnoreCase))
        {
            user.UserName = normalizedEmail;
            user.Email = normalizedEmail;
            user.EmailConfirmed = true;

            var updateResult = await userManager.UpdateAsync(user);
            ThrowIfFailed(updateResult);
        }

        await EnsureSecurityStampAsync(userManager, user);
        if (!await userManager.IsInRoleAsync(user, roleName))
        {
            var addRoleResult = await userManager.AddToRoleAsync(user, roleName);
            ThrowIfFailed(addRoleResult);
        }
    }

    private static async Task EnsureUserWithRolesAsync(
        UserManager<User> userManager,
        IReadOnlyList<string> roleNames,
        string email,
        string password)
    {
        var normalizedEmail = email.Trim();
        var user = await userManager.FindByEmailAsync(normalizedEmail)
                   ?? await userManager.FindByNameAsync(normalizedEmail);

        if (user is null)
        {
            user = new User
            {
                Id = Guid.NewGuid().ToString(),
                UserName = normalizedEmail,
                Email = normalizedEmail,
                EmailConfirmed = true,
                IsActive = true,
                CreateDatetimeAt = DateTime.UtcNow,
                IsDeleted = false
            };

            var createResult = await userManager.CreateAsync(user, password);
            ThrowIfFailed(createResult);
        }
        else if (!string.Equals(user.UserName, normalizedEmail, StringComparison.OrdinalIgnoreCase)
                 || !string.Equals(user.Email, normalizedEmail, StringComparison.OrdinalIgnoreCase))
        {
            user.UserName = normalizedEmail;
            user.Email = normalizedEmail;
            user.EmailConfirmed = true;

            var updateResult = await userManager.UpdateAsync(user);
            ThrowIfFailed(updateResult);
        }

        await EnsureSecurityStampAsync(userManager, user);

        foreach (var roleName in roleNames)
        {
            if (!await userManager.IsInRoleAsync(user, roleName))
            {
                var addRoleResult = await userManager.AddToRoleAsync(user, roleName);
                ThrowIfFailed(addRoleResult);
            }
        }
    }

    private static async Task EnsureSecurityStampAsync(UserManager<User> userManager, User user)
    {
        if (!string.IsNullOrWhiteSpace(user.SecurityStamp))
        {
            return;
        }

        user.SecurityStamp = Guid.NewGuid().ToString("N");
        var updateResult = await userManager.UpdateAsync(user);
        ThrowIfFailed(updateResult);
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
