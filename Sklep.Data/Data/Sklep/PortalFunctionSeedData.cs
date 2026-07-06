using Microsoft.EntityFrameworkCore;

namespace Sklep.Data.Data.Sklep;

public static class PortalFunctionSeedData
{
    public static void Initialize(SklepDbContext context)
    {
        EnsurePortalFunctions(context);
        context.SaveChanges();
    }

    private static void EnsurePortalFunctions(SklepDbContext context)
    {
        var seeds = new[]
        {
            new { Name = "Marketing", Code = PortalFunctionCodes.Marketing },
            new { Name = "Kamerzysta", Code = PortalFunctionCodes.Cameraman }
        };

        foreach (var seed in seeds)
        {
            var existing = context.PortalFunctions
                .IgnoreQueryFilters()
                .FirstOrDefault(item => item.Code == seed.Code);

            if (existing is null)
            {
                context.PortalFunctions.Add(new PortalFunction
                {
                    Name = seed.Name,
                    Code = seed.Code
                });
            }
            else if (!existing.IsDeleted)
            {
                existing.Name = seed.Name;
            }
        }
    }
}
