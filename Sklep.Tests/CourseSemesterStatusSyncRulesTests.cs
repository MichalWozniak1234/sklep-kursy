using Sklep.Models;
using Xunit;

namespace Sklep.Tests;

public class CourseSemesterStatusSyncRulesTests
{
    [Fact]
    public void Classify_WhenInsideSemester_MarksPastCompletedAndFarDraft()
    {
        var winter2025 = Window(1, 2025, 10, 1, 2026, 2, 15);
        var summer2026 = Window(2, 2026, 2, 20, 2026, 7, 5);
        var winter2026 = Window(3, 2026, 10, 1, 2027, 2, 15);
        var summer2027 = Window(4, 2027, 2, 20, 2027, 7, 5);

        var result = CourseSemesterStatusSyncRules.Classify(
            [winter2025, summer2026, winter2026, summer2027],
            new DateTime(2026, 4, 15));

        Assert.Equal([1], result.CompletedSemesterIds.OrderBy(id => id));
        Assert.Equal([4], result.DraftSemesterIds.OrderBy(id => id));
    }

    [Fact]
    public void Classify_WhenInGap_TreatsFirstUpcomingAsNext()
    {
        var summer2026 = Window(2, 2026, 2, 20, 2026, 7, 5);
        var winter2026 = Window(3, 2026, 10, 1, 2027, 2, 15);
        var summer2027 = Window(4, 2027, 2, 20, 2027, 7, 5);

        var result = CourseSemesterStatusSyncRules.Classify(
            [summer2026, winter2026, summer2027],
            new DateTime(2026, 8, 24));

        Assert.Equal([2], result.CompletedSemesterIds.OrderBy(id => id));
        Assert.Equal([4], result.DraftSemesterIds.OrderBy(id => id));
    }

    [Fact]
    public void Classify_WhenNoUpcomingSemesters_MarksAllEndedAsCompleted()
    {
        var winter2025 = Window(1, 2025, 10, 1, 2026, 2, 15);
        var summer2026 = Window(2, 2026, 2, 20, 2026, 7, 5);

        var result = CourseSemesterStatusSyncRules.Classify(
            [winter2025, summer2026],
            new DateTime(2026, 8, 24));

        Assert.Equal([1, 2], result.CompletedSemesterIds.OrderBy(id => id));
        Assert.Empty(result.DraftSemesterIds);
    }

    [Fact]
    public void Classify_WhenAllSemestersAreUpcoming_LeavesFirstAsNext()
    {
        var winter2026 = Window(3, 2026, 10, 1, 2027, 2, 15);
        var summer2027 = Window(4, 2027, 2, 20, 2027, 7, 5);
        var winter2027 = Window(5, 2027, 10, 1, 2028, 2, 15);

        var result = CourseSemesterStatusSyncRules.Classify(
            [winter2026, summer2027, winter2027],
            new DateTime(2026, 8, 24));

        Assert.Empty(result.CompletedSemesterIds);
        Assert.Equal([4, 5], result.DraftSemesterIds.OrderBy(id => id));
    }

    [Fact]
    public void Classify_WhenEmpty_ReturnsEmptySets()
    {
        var result = CourseSemesterStatusSyncRules.Classify([], new DateTime(2026, 8, 24));

        Assert.Empty(result.CompletedSemesterIds);
        Assert.Empty(result.DraftSemesterIds);
    }

    private static CourseSemesterWindow Window(
        int id,
        int startYear,
        int startMonth,
        int startDay,
        int endYear,
        int endMonth,
        int endDay)
    {
        return new CourseSemesterWindow(
            id,
            new DateTime(startYear, startMonth, startDay),
            new DateTime(endYear, endMonth, endDay));
    }
}
