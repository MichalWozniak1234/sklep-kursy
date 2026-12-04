using Sklep.Data.Data.Sklep.Identity;
using Xunit;

namespace Sklep.Tests;

public class RoleNamesTests
{
    [Fact]
    public void NormalizeAssignedRoles_AddsEmployeeWhenKadrySelected()
    {
        var roles = RoleNames.NormalizeAssignedRoles(["Kadry"]);

        Assert.Contains(RoleNames.Employee, roles);
        Assert.Contains(RoleNames.Kadry, roles);
    }

    [Fact]
    public void NormalizeAssignedRoles_KeepsExistingEmployeeRole()
    {
        var roles = RoleNames.NormalizeAssignedRoles([RoleNames.Employee, RoleNames.Kadry]);

        Assert.Equal(2, roles.Count);
        Assert.Contains(RoleNames.Employee, roles);
        Assert.Contains(RoleNames.Kadry, roles);
    }
}
