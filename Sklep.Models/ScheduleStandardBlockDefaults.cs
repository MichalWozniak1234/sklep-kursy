using Sklep.Models.DTO.Schedule;

namespace Sklep.Models;

public static class ScheduleStandardBlockDefaults
{
    public static readonly (int SortOrder, int StartMinutes, int EndMinutes)[] Blocks =
    [
        (0, 8 * 60, 10 * 60 + 15),
        (1, 10 * 60 + 30, 12 * 60 + 45),
        (2, 13 * 60 + 30, 15 * 60 + 45),
        (3, 16 * 60, 18 * 60 + 15),
        (4, 18 * 60 + 30, 20 * 60 + 45),
    ];

    public static IReadOnlyList<ScheduleStandardBlockDto> CreateDefaultBlockDtos()
    {
        return Blocks
            .Select(block => ToDto(block.SortOrder, block.StartMinutes, block.EndMinutes))
            .ToList();
    }

    public static int GetDefaultStandardBlockMinutes()
    {
        return Blocks.Max(block => block.EndMinutes - block.StartMinutes);
    }

    public static ScheduleStandardBlockDto ToDto(int sortOrder, int startMinutes, int endMinutes)
    {
        return new ScheduleStandardBlockDto
        {
            Index = sortOrder,
            StartMinutes = startMinutes,
            EndMinutes = endMinutes,
            Label = $"{FormatMinutes(startMinutes)} - {FormatMinutes(endMinutes)}",
        };
    }

    private static string FormatMinutes(int minutes)
    {
        var hours = minutes / 60;
        var mins = minutes % 60;
        return $"{hours:00}:{mins:00}";
    }
}
