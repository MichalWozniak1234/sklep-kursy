using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Infrastructure.Helpers;

public static class StudyPlanSemesterCalendarMapper
{
    public sealed record CalendarTarget(int AcademicYearStart, int AcademicYearEnd, SemesterType Type);

    public static CalendarTarget Map(
        int studyYearsStart,
        int programSemesterNumber,
        SemesterType firstSemesterType = SemesterType.Winter)
    {
        var index = Math.Max(0, programSemesterNumber - 1);
        var type = index % 2 == 0
            ? firstSemesterType
            : Opposite(firstSemesterType);

        var yearOffset = firstSemesterType == SemesterType.Winter ? 0 : -1;
        var academicYearStart = studyYearsStart
            + yearOffset
            + (index + (firstSemesterType == SemesterType.Summer ? 1 : 0)) / 2;

        return new CalendarTarget(academicYearStart, academicYearStart + 1, type);
    }

    private static SemesterType Opposite(SemesterType type) =>
        type == SemesterType.Winter ? SemesterType.Summer : SemesterType.Winter;
}
