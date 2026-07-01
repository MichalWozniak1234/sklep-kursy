using Sklep.Models.TimeGrids;
using Xunit;

namespace Sklep.Tests;

public class TimeGridIncludedDatesRulesTests
{
    [Fact]
    public void IsExplicitEmptyIncludedDates_recognizes_marker()
    {
        Assert.True(TimeGridIncludedDatesRules.IsExplicitEmptyIncludedDates("__none__"));
        Assert.False(TimeGridIncludedDatesRules.IsExplicitEmptyIncludedDates(""));
        Assert.False(TimeGridIncludedDatesRules.IsExplicitEmptyIncludedDates("2026-10-05"));
    }

    [Fact]
    public void NormalizeIncludedDates_preserves_marker()
    {
        Assert.Equal("__none__", TimeGridIncludedDatesRules.NormalizeIncludedDates("__none__"));
        Assert.Equal("", TimeGridIncludedDatesRules.NormalizeIncludedDates(""));
    }

    [Fact]
    public void ShouldIncludeDateInRange_skips_all_dates_for_marker()
    {
        var date = new DateOnly(2026, 10, 5);

        Assert.False(TimeGridIncludedDatesRules.ShouldIncludeDateInRange("__none__", date, [1, 2, 3, 4, 5]));
        Assert.True(TimeGridIncludedDatesRules.ShouldIncludeDateInRange("", date, [1, 2, 3, 4, 5]));
        Assert.True(
            TimeGridIncludedDatesRules.ShouldIncludeDateInRange("2026-10-05", date, [1, 2, 3, 4, 5]));
        Assert.False(
            TimeGridIncludedDatesRules.ShouldIncludeDateInRange("2026-10-06", date, [1, 2, 3, 4, 5]));
    }
}
