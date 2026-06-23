namespace Sklep.Models.Helpers;

public static class FinalGradeCalculator
{
    public static decimal CalculatePercentage(decimal totalEarned, decimal totalMax)
    {
        if (totalMax <= 0)
        {
            return 0;
        }

        var percentage = totalEarned / totalMax * 100m;
        return Math.Round(Math.Clamp(percentage, 0, 100), 2);
    }

    public static decimal MapPercentageToFinalGrade(decimal percentage)
    {
        var normalized = Math.Clamp(percentage, 0, 100);

        if (normalized <= 50)
        {
            return 2.0m;
        }

        if (normalized <= 60)
        {
            return 3.0m;
        }

        if (normalized <= 70)
        {
            return 3.5m;
        }

        if (normalized <= 78)
        {
            return 4.0m;
        }

        if (normalized <= 86)
        {
            return 4.5m;
        }

        if (normalized <= 94)
        {
            return 5.0m;
        }

        return 5.5m;
    }

    public static (decimal TotalEarned, decimal TotalMax, decimal Percentage, decimal FinalGrade) CalculateSummary(
        IEnumerable<(decimal Earned, decimal Max)> componentScores)
    {
        var scores = componentScores.ToList();
        var totalEarned = scores.Sum(score => score.Earned);
        var totalMax = scores.Sum(score => score.Max);
        var percentage = CalculatePercentage(totalEarned, totalMax);
        var finalGrade = MapPercentageToFinalGrade(percentage);

        return (totalEarned, totalMax, percentage, finalGrade);
    }

    public static string GetGradeShortLabel(decimal grade)
    {
        return grade switch
        {
            2.0m => "ndst",
            3.0m => "dost",
            3.5m => "+dost",
            4.0m => "db",
            4.5m => "+db",
            5.0m => "bdb",
            5.5m => "celujący",
            _ => grade.ToString("0.0", System.Globalization.CultureInfo.GetCultureInfo("pl-PL"))
        };
    }

    public static string GetGradeFullLabel(decimal grade)
    {
        return grade switch
        {
            2.0m => "niedostateczny",
            3.0m => "dostateczny",
            3.5m => "dostateczny plus",
            4.0m => "dobry",
            4.5m => "dobry plus",
            5.0m => "bardzo dobry",
            5.5m => "celujący",
            _ => grade.ToString("0.0", System.Globalization.CultureInfo.GetCultureInfo("pl-PL"))
        };
    }

    public static string FormatGradeDisplay(decimal grade)
    {
        var formattedValue = grade.ToString("0.0", System.Globalization.CultureInfo.GetCultureInfo("pl-PL"));
        return $"{GetGradeShortLabel(grade)} ({formattedValue})";
    }

    public static bool IsValidFinalGrade(decimal grade) =>
        grade is 2.0m or 3.0m or 3.5m or 4.0m or 4.5m or 5.0m or 5.5m;
}
