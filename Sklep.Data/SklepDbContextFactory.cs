using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using Sklep.Data.Data;

namespace Sklep.Data;

public class SklepDbContextFactory : IDesignTimeDbContextFactory<SklepDbContext>
{
    private const string IntranetUserSecretsId = "2ccaabb7-dd1f-4e26-8d55-ae700195d962";

    public SklepDbContext CreateDbContext(string[] args)
    {
        var connectionString = ResolveConnectionString();

        var optionsBuilder = new DbContextOptionsBuilder<SklepDbContext>();
        optionsBuilder.UseSqlServer(connectionString);

        return new SklepDbContext(optionsBuilder.Options);
    }

    private static string ResolveConnectionString()
    {
        var fromEnvironment = Environment.GetEnvironmentVariable("ConnectionStrings__SklepDBContext");
        if (!string.IsNullOrWhiteSpace(fromEnvironment))
        {
            return fromEnvironment;
        }

        var configurationBasePath = ResolveConfigurationBasePath();
        var environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development";

        var configuration = new ConfigurationBuilder()
            .SetBasePath(configurationBasePath)
            .AddJsonFile("appsettings.json", optional: true)
            .AddJsonFile($"appsettings.{environment}.json", optional: true)
            .AddUserSecrets(IntranetUserSecretsId)
            .AddEnvironmentVariables()
            .Build();

        var connectionString = configuration.GetConnectionString("SklepDBContext");
        if (!string.IsNullOrWhiteSpace(connectionString))
        {
            return connectionString;
        }

        throw new InvalidOperationException(
            "Brak connection stringa 'SklepDBContext'. Ustaw zmien srodowiskowa ConnectionStrings__SklepDBContext " +
            "albo dotnet user-secrets set \"ConnectionStrings:SklepDBContext\" \"...\" --project ./Sklep.Intranet/Sklep.Intranet.csproj");
    }

    private static string ResolveConfigurationBasePath()
    {
        var currentDirectory = Directory.GetCurrentDirectory();
        var intranetPath = Path.Combine(currentDirectory, "Sklep.Intranet");
        if (File.Exists(Path.Combine(intranetPath, "appsettings.json")))
        {
            return intranetPath;
        }

        if (File.Exists(Path.Combine(currentDirectory, "appsettings.json")))
        {
            return currentDirectory;
        }

        var parentIntranetPath = Path.Combine(currentDirectory, "..", "Sklep.Intranet");
        if (File.Exists(Path.Combine(parentIntranetPath, "appsettings.json")))
        {
            return Path.GetFullPath(parentIntranetPath);
        }

        return currentDirectory;
    }
}
