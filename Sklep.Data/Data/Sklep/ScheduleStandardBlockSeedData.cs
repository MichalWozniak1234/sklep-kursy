using Sklep.Data.Data.Sklep;

using Sklep.Models;

namespace Sklep.Data.Data.Sklep;

public static class ScheduleStandardBlockSeedData
{
    public static void Initialize(SklepDbContext context)
    {
        if (context.ScheduleStandardBlocks.Any(block => !block.IsDeleted))
        {
            return;
        }

        foreach (var (sortOrder, startMinutes, endMinutes) in ScheduleStandardBlockDefaults.Blocks)
        {
            context.ScheduleStandardBlocks.Add(new ScheduleStandardBlock
            {
                SortOrder = sortOrder,
                StartMinutes = startMinutes,
                EndMinutes = endMinutes,
                IsActive = true,
            });
        }

        context.SaveChanges();
    }
}
