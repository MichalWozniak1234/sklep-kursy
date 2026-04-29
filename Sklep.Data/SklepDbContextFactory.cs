using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Sklep.Data.Data;

namespace Sklep.Data;

public class SklepDbContextFactory : IDesignTimeDbContextFactory<SklepDbContext>
{
    public SklepDbContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__SklepDBContext")
            ?? throw new InvalidOperationException(
                "Brak zmiennej środowiskowej ConnectionStrings__SklepDBContext.");

        var optionsBuilder = new DbContextOptionsBuilder<SklepDbContext>();

        optionsBuilder.UseSqlServer(connectionString);

        return new SklepDbContext(optionsBuilder.Options);
    }
}