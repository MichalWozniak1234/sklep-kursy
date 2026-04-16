using System.Globalization;
using Microsoft.AspNetCore.Localization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;

namespace Sklep.PortalWWW
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var app = BuildApplication(args);
            //InitializeSeedData(app);
            ConfigureEnvironment(app);
            ConfigureHttpPipeline(app);
            app.Run();
        }

        private static WebApplication BuildApplication(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.
            builder.Services.AddControllers();
            builder.Services.Configure<RequestLocalizationOptions>(options =>
            {
                var supportedCultures = new[] { new CultureInfo("pl-PL") };

                options.DefaultRequestCulture = new RequestCulture("pl-PL");
                options.SupportedCultures = supportedCultures;
                options.SupportedUICultures = supportedCultures;
            });
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddOpenApi();

            builder.Services.AddDbContext<SklepDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("SklepDBContext")
                        ?? throw new InvalidOperationException("Nie znaleziono connection stringa 'SklepDBContext'."),
                    sqlOptions => sqlOptions.MigrationsAssembly("Sklep.Data")));

            return builder.Build();
        }


        //private static void InitializeSeedData(WebApplication app)
        //{
        //    using var scope = app.Services.CreateScope();
        //    var services = scope.ServiceProvider;

        //    try
        //    {
        //        var context = services.GetRequiredService<SklepDbContext>();
        //        SeedData.Initialize(context);
        //    }
        //    catch (Exception ex)
        //    {
        //        var logger = services.GetRequiredService<ILogger<Program>>();
        //        logger.LogError(ex, "Error during database seeding.");
        //    }
        //}

        private static void ConfigureEnvironment(WebApplication app)
        {
            if (!app.Environment.IsDevelopment())
            {
                app.UseExceptionHandler("/error");
                app.UseHsts();
            }
            else
            {
                app.MapOpenApi();
            }
        }

        private static void ConfigureHttpPipeline(WebApplication app)
        {
            app.UseRequestLocalization();

            var runningInContainer = Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_CONTAINER") == "true";

            if (!runningInContainer)
            {
                app.UseHttpsRedirection();
            }

            app.UseAuthorization();

            app.MapControllers();
        }
    }
}
