using Microsoft.AspNetCore.Identity;

namespace Sklep.Data.Data.Sklep.Identity
{
    public static class IdentitySeedData
    {
        public static async Task InitializeAsync(UserManager<User> userManager, RoleManager<IdentityRole<string>> roleManager)
        {
            await EnsureRoleAsync(roleManager, RoleNames.Admin);
            await EnsureRoleAsync(roleManager, RoleNames.Employee);
            await EnsureRoleAsync(roleManager, RoleNames.Customer);

            await EnsureUserAsync(
                userManager,
                RoleNames.Admin,
                "admin",
                "admin@sklep.local",
                "Admin1234");

            await EnsureUserAsync(
                userManager,
                RoleNames.Employee,
                "employee",
                "employee@sklep.local",
                "Employee1234");

            var customerUsers = userManager.Users
                .Where(user => user.UserName != null && user.UserName.StartsWith("student"))
                .ToList();

            foreach (var customerUser in customerUsers)
            {
                await EnsureSecurityStampAsync(userManager, customerUser);
                if (!await userManager.IsInRoleAsync(customerUser, RoleNames.Customer))
                {
                    await userManager.AddToRoleAsync(customerUser, RoleNames.Customer);
                }
            }
        }

        private static async Task EnsureRoleAsync(RoleManager<IdentityRole<string>> roleManager, string roleName)
        {
            if (await roleManager.RoleExistsAsync(roleName))
            {
                return;
            }

            await roleManager.CreateAsync(new IdentityRole<string>
            {
                Id = Guid.NewGuid().ToString(),
                Name = roleName
            });
        }

        private static async Task EnsureUserAsync(
            UserManager<User> userManager,
            string roleName,
            string userName,
            string email,
            string password)
        {
            var user = await userManager.FindByNameAsync(userName);
            if (user is null)
            {
                user = new User
                {
                    Id = Guid.NewGuid().ToString(),
                    UserName = userName,
                    Email = email,
                    EmailConfirmed = true,
                    IsActive = true,
                    CreateDatetimeAt = DateTime.UtcNow,
                    IsDeleted = false
                };

                var createResult = await userManager.CreateAsync(user, password);
                ThrowIfFailed(createResult);
            }

            await EnsureSecurityStampAsync(userManager, user);
            if (!await userManager.IsInRoleAsync(user, roleName))
            {
                var addRoleResult = await userManager.AddToRoleAsync(user, roleName);
                ThrowIfFailed(addRoleResult);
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
}
