using Sklep.Models;
using Xunit;

namespace Sklep.Tests;

public class CourseMaterialFolderRulesTests
{
    [Fact]
    public void CountDepth_RootFolderIsLevelOne()
    {
        Assert.Equal(1, CourseMaterialFolderRules.CountDepth(new Dictionary<int, int?>(), null));
    }

    [Fact]
    public void CountDepth_CountsAncestors()
    {
        var parents = new Dictionary<int, int?>
        {
            [1] = null,
            [2] = 1,
            [3] = 2
        };

        Assert.Equal(4, CourseMaterialFolderRules.CountDepth(parents, 3));
    }

    [Fact]
    public void EnsureDepth_ThrowsAboveLimit()
    {
        Assert.Throws<InvalidOperationException>(() =>
            CourseMaterialFolderRules.EnsureDepth(CourseMaterialFolderRules.MaxDepth + 1));
    }

    [Fact]
    public void EnsureNoCycle_ThrowsWhenMovingIntoDescendant()
    {
        var parents = new Dictionary<int, int?>
        {
            [1] = null,
            [2] = 1,
            [3] = 2
        };

        Assert.Throws<InvalidOperationException>(() =>
            CourseMaterialFolderRules.EnsureNoCycle(parents, 1, 3));
    }

    [Fact]
    public void NormalizeName_TrimsAndRejectsEmpty()
    {
        Assert.Equal("Wykłady", CourseMaterialFolderRules.NormalizeName("  Wykłady  "));
        Assert.Throws<InvalidOperationException>(() => CourseMaterialFolderRules.NormalizeName("   "));
    }
}
