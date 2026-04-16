using System.Globalization;
using Microsoft.AspNetCore.Localization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Services.Services;

namespace Sklep.Intranet
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var app = BuildApplication(args);
            ApplyAutomaticMigrations(app);
            InitializeSeedData(app);
            ConfigureEnvironment(app);
            ConfigureHttpPipeline(app);
            app.Run();
        }

        private static WebApplication BuildApplication(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddControllers();
            builder.Services.AddProblemDetails();
            builder.Services.AddOpenApi();
            builder.Services.Configure<RequestLocalizationOptions>(options =>
            {
                var supportedCultures = new[] { new CultureInfo("pl-PL") };

                options.DefaultRequestCulture = new RequestCulture("pl-PL");
                options.SupportedCultures = supportedCultures;
                options.SupportedUICultures = supportedCultures;
            });

            builder.Services.AddDbContext<SklepDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("SklepDBContext")
                        ?? throw new InvalidOperationException("Nie znaleziono connection stringa 'SklepDBContext'."),
                    sqlOptions => sqlOptions.MigrationsAssembly("Sklep.Data")));

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("ReactFrontend", policy =>
                {
                    policy
                        .WithOrigins("http://localhost:5173", "http://localhost:5174")
                        .AllowAnyHeader()
                        .AllowAnyMethod();
                });
            });

            DependencyInjectionFactory.Resolve(builder.Services, builder.Configuration);

            return builder.Build();
        }

        private static void ApplyAutomaticMigrations(WebApplication app)
        {
            using var scope = app.Services.CreateScope();
            var services = scope.ServiceProvider;

            try
            {
                var context = services.GetRequiredService<SklepDbContext>();
                context.Database.Migrate();
            }
            catch (Exception ex)
            {
                var logger = services.GetRequiredService<ILogger<Program>>();
                logger.LogError(ex, "Wystąpił błąd podczas migracji bazy danych.");
            }
        }

        private static void InitializeSeedData(WebApplication app)
        {
            using var scope = app.Services.CreateScope();
            var services = scope.ServiceProvider;

            try
            {
                var context = services.GetRequiredService<SklepDbContext>();
                SeedData.Initialize(context);
            }
            catch (Exception ex)
            {
                var logger = services.GetRequiredService<ILogger<Program>>();
                logger.LogError(ex, "Wystąpił błąd podczas inicjalizacji danych.");
            }
        }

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

            app.UseCors("ReactFrontend");

            app.UseAuthorization();

            app.MapControllers();
        }
    }
}
