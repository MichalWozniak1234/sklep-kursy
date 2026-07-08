using Sklep.Models;
using Xunit;

namespace Sklep.Tests;

public class LessonHourConstantsTests
{
    [Fact]
    public void ToLessonHours_ConvertsClockMinutesToLessonHours()
    {
        Assert.Equal(3m, LessonHourConstants.ToLessonHours(135));
        Assert.Equal(30m, LessonHourConstants.ToLessonHours(1350));
        Assert.Equal(2m, LessonHourConstants.ToLessonHours(120, 60));
    }

    [Fact]
    public void FromLessonHours_ConvertsLessonHoursToClockMinutes()
    {
        Assert.Equal(135, LessonHourConstants.FromLessonHours(3));
        Assert.Equal(1350, LessonHourConstants.FromLessonHours(30));
        Assert.Equal(120, LessonHourConstants.FromLessonHours(2, 60));
    }

    [Fact]
    public void ToRequiredMeetingMinutes_UsesPlanHoursAndScheduleParameter()
    {
        Assert.Equal(360, LessonHourConstants.ToRequiredMeetingMinutes(540, 30));
        Assert.Equal(450, LessonHourConstants.ToRequiredMeetingMinutes(450, 45));
    }

    [Fact]
    public void ToPlanLessonHoursRounded_UsesCanonicalStorage()
    {
        Assert.Equal(12, LessonHourConstants.ToPlanLessonHoursRounded(540));
        Assert.Equal(10, LessonHourConstants.ToPlanLessonHoursRounded(450));
    }

    [Fact]
    public void SuggestedPrice_UsesLessonHoursNotClockHours()
    {
        const int durationMinutes = 1350;
        const decimal hourlyRate = 100m;

        var suggestedPrice = Math.Round(
            LessonHourConstants.ToLessonHours(durationMinutes) * hourlyRate,
            0,
            MidpointRounding.AwayFromZero);

        Assert.Equal(3000m, suggestedPrice);
    }
}
