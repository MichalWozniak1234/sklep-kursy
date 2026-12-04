namespace Sklep.Models;

public static class LessonHourConstants
{
    public const int DefaultMinutesPerLessonHour = 45;
    public const int MinutesPerLessonHour = DefaultMinutesPerLessonHour;

    public static decimal ToLessonHours(int durationMinutes, int? lessonHourMinutes = null) =>
        durationMinutes / (decimal)(lessonHourMinutes ?? DefaultMinutesPerLessonHour);

    public static int FromLessonHours(decimal lessonHours, int? lessonHourMinutes = null) =>
        (int)Math.Round(
            lessonHours * (lessonHourMinutes ?? DefaultMinutesPerLessonHour),
            MidpointRounding.AwayFromZero);

    public static int ToPlanLessonHoursRounded(int planDurationMinutes) =>
        (int)Math.Round(
            planDurationMinutes / (decimal)DefaultMinutesPerLessonHour,
            MidpointRounding.AwayFromZero);

    public static int ToRequiredMeetingMinutes(int planDurationMinutes, int scheduleLessonHourMinutes) =>
        FromLessonHours(ToPlanLessonHoursRounded(planDurationMinutes), scheduleLessonHourMinutes);
}
