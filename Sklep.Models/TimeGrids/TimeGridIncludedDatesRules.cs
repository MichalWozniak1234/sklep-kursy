namespace Sklep.Models.TimeGrids;

public static class TimeGridIncludedDatesRules
{
    public const string ExplicitEmptyIncludedDates = "__none__";

    public static bool IsExplicitEmptyIncludedDates(string value) =>
        string.Equals(value, ExplicitEmptyIncludedDates, StringComparison.Ordinal);

    public static string NormalizeIncludedDates(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return string.Empty;
        }

        if (IsExplicitEmptyIncludedDates(value.Trim()))
        {
            return ExplicitEmptyIncludedDates;
        }

        var parsed = value
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(item => DateOnly.TryParseExact(item, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out var date)
                ? date
                : (DateOnly?)null)
            .Where(date => date.HasValue)
            .Select(date => date!.Value)
            .Distinct()
            .OrderBy(date => date)
            .Select(date => date.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture));

        return string.Join(", ", parsed);
    }

    public static bool ShouldIncludeDateInRange(string includedDates, DateOnly date, HashSet<int> allowedDaySet)
    {
        if (IsExplicitEmptyIncludedDates(includedDates))
        {
            return false;
        }

        var dayNumber = ToBusinessDayNumber(date.DayOfWeek);
        if (allowedDaySet.Count > 0 && !allowedDaySet.Contains(dayNumber))
        {
            return false;
        }

        var includedDateSet = ParseDateSet(includedDates);
        if (includedDateSet.Count > 0 && !includedDateSet.Contains(date))
        {
            return false;
        }

        return true;
    }

    private static HashSet<DateOnly> ParseDateSet(string value) =>
        value.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(item => DateOnly.TryParseExact(item, "yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.None, out var date)
                ? date
                : (DateOnly?)null)
            .Where(date => date.HasValue)
            .Select(date => date!.Value)
            .ToHashSet();

    private static int ToBusinessDayNumber(DayOfWeek dayOfWeek) =>
        dayOfWeek == DayOfWeek.Sunday ? 7 : (int)dayOfWeek;
}
