using Sklep.Data.Data.Sklep.Identity;
using Xunit;

namespace Sklep.Tests;

public class IntranetModulePermissionsTests
{
    [Fact]
    public void Kadry_HasWorkersModuleOnly()
    {
        var modules = IntranetModulePermissions.GetModulesForRoles([RoleNames.Kadry]);

        Assert.Single(modules);
        Assert.Contains(IntranetModulePermissions.Workers, modules);
    }

    [Fact]
    public void Admin_IncludesWorkersAndSalesModules()
    {
        var modules = IntranetModulePermissions.GetModulesForRoles([RoleNames.Admin]);

        Assert.Contains(IntranetModulePermissions.Workers, modules);
        Assert.Contains(IntranetModulePermissions.Orders, modules);
        Assert.Contains(IntranetModulePermissions.SyllabusTemplate, modules);
    }

    [Fact]
    public void BackofficeOperator_HasSalesModulesOnly()
    {
        var modules = IntranetModulePermissions.GetModulesForRoles([RoleNames.BackofficeOperator]);

        Assert.Contains(IntranetModulePermissions.Buyers, modules);
        Assert.DoesNotContain(IntranetModulePermissions.Workers, modules);
    }

    [Fact]
    public void UserHasModule_ReturnsTrueWhenAnyRoleMatches()
    {
        var hasWorkers = IntranetModulePermissions.UserHasModule(
            [RoleNames.Kadry, RoleNames.Employee],
            IntranetModulePermissions.Workers);

        Assert.True(hasWorkers);
    }
}
