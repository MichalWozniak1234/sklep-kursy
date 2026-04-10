using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Sklep.Data.Data;

namespace Sklep.Data;

public class SklepDbContextFactory : IDesignTimeDbContextFactory<SklepDbContext>
{
    public SklepDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<SklepDbContext>();

        optionsBuilder.UseSqlServer(
            "Server=(localdb)\\MSSQLLocalDB;Database=SklepDb;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True");

        return new SklepDbContext(optionsBuilder.Options);
    }
}