using Sklep.Models;
using Sklep.Models.DTO.Enrollments;
using Xunit;

namespace Sklep.Tests;

public class AcademicSemesterDefaultsTests
{
    [Fact]
    public void ResolveDefaultId_ReturnsCurrentSemester_WhenDateIsInRange()
    {
        var now = new DateTime(2026, 3, 15, 0, 0, 0, DateTimeKind.Utc);
        var semesters = new[]
        {
            Semester(1, "2025/2026 zimowy", new DateTime(2025, 10, 1), new DateTime(2026, 2, 15)),
            Semester(2, "2025/2026 letni", new DateTime(2026, 2, 16), new DateTime(2026, 6, 30)),
            Semester(3, "2026/2027 zimowy", new DateTime(2026, 10, 1), new DateTime(2027, 2, 15)),
        };

        Assert.Equal(2, AcademicSemesterDefaults.ResolveDefaultId(semesters, now));
    }

    [Fact]
    public void ResolveDefaultId_ReturnsLastStartedSemester_WhenDateIsInGap()
    {
        var now = new DateTime(2026, 8, 21, 0, 0, 0, DateTimeKind.Utc);
        var semesters = new[]
        {
            Semester(1, "2025/2026 zimowy", new DateTime(2025, 10, 1), new DateTime(2026, 2, 15)),
            Semester(2, "2025/2026 letni", new DateTime(2026, 2, 16), new DateTime(2026, 6, 30)),
            Semester(3, "2026/2027 zimowy", new DateTime(2026, 10, 1), new DateTime(2027, 2, 15)),
        };

        Assert.Equal(2, AcademicSemesterDefaults.ResolveDefaultId(semesters, now));
    }

    [Fact]
    public void ResolveDefaultId_ReturnsNewSemester_WhenDateEntersNextRange()
    {
        var now = new DateTime(2026, 10, 2, 0, 0, 0, DateTimeKind.Utc);
        var semesters = new[]
        {
            Semester(1, "2025/2026 zimowy", new DateTime(2025, 10, 1), new DateTime(2026, 2, 15)),
            Semester(2, "2025/2026 letni", new DateTime(2026, 2, 16), new DateTime(2026, 6, 30)),
            Semester(3, "2026/2027 zimowy", new DateTime(2026, 10, 1), new DateTime(2027, 2, 15)),
        };

        Assert.Equal(3, AcademicSemesterDefaults.ResolveDefaultId(semesters, now));
    }

    [Fact]
    public void ResolveDefaultId_ReturnsNull_WhenListIsEmpty()
    {
        Assert.Null(AcademicSemesterDefaults.ResolveDefaultId(Array.Empty<MyAcademicSemesterListItemDto>()));
    }

    private static MyAcademicSemesterListItemDto Semester(
        int id,
        string name,
        DateTime start,
        DateTime end) =>
        new()
        {
            Id = id,
            Name = name,
            StartDate = start,
            EndDate = end,
            IsCurrent = false
        };
}
