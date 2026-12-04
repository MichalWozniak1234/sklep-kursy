namespace Sklep.Data.Data.Sklep.Identity;

public static class RoleNames
{
    public const string Admin = "Admin";
    public const string Employee = "Employee";
    public const string BackofficeOperator = "BackofficeOperator";
    public const string Kadry = "Kadry";
    public const string Customer = "Customer";
    public const string Student = "Student";
    public const string IntranetAccessRoles = Admin + "," + BackofficeOperator + "," + Kadry;
    public const string WorkerFunctionsAccessRoles = Admin + "," + Kadry;

    public static IReadOnlyList<string> NormalizeAssignedRoles(IEnumerable<string> requestedRoles)
    {
        var roles = requestedRoles
            .Where(role => !string.IsNullOrWhiteSpace(role))
            .Select(role => role.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (roles.Any(role => string.Equals(role, Kadry, StringComparison.OrdinalIgnoreCase))
            && !roles.Any(role => string.Equals(role, Employee, StringComparison.OrdinalIgnoreCase)))
        {
            roles.Add(Employee);
        }

        return roles;
    }
}
