using System.Globalization;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Localization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Intranet.Hosting;
using Sklep.Interfaces.Services;

namespace Sklep.Intranet;

public class Program
{
    public static void Main(string[] args)
    {
        var app = BuildApplication(args);
        ApplyAutomaticMigrations(app);
        InitializeSystemParameterData(app);
        InitializeSeedData(app);
        InitializeIdentityData(app).GetAwaiter().GetResult();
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
        builder.Services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = "Sklep.Intranet",
                Version = "v1"
            });

            options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
            {
                Name = "Authorization",
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                BearerFormat = "JWT",
                In = ParameterLocation.Header,
                Description = "Wklej sam token JWT bez prefiksu Bearer."
            });

            options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
            {
                {
                    new OpenApiSecuritySchemeReference("Bearer", document, null),
                    []
                }
            });
        });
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

        if (builder.Environment.IsDevelopment())
        {
            builder.Services
                .AddMiniProfiler(options =>
                {
                    options.RouteBasePath = "/mini-profiler-resources";
                    options.EnableServerTimingHeader = true;
                    options.ResultsAuthorize = _ => true;
                    options.ResultsListAuthorize = _ => true;
                })
                .AddEntityFramework();
        }

        builder.Services.AddIdentityCore<User>(options =>
            {
                options.User.RequireUniqueEmail = true;
                options.Password.RequiredLength = 8;
                options.Password.RequireDigit = true;
                options.Password.RequireLowercase = false;
                options.Password.RequireUppercase = false;
                options.Password.RequireNonAlphanumeric = false;
            })
            .AddRoles<Role>()
            .AddEntityFrameworkStores<SklepDbContext>()
            .AddSignInManager()
            .AddDefaultTokenProviders();

        var jwtSection = builder.Configuration.GetSection("Jwt");
        var jwtKey = jwtSection["Key"]
            ?? throw new InvalidOperationException("Brak konfiguracji Jwt:Key.");
        var jwtIssuer = jwtSection["Issuer"]
            ?? throw new InvalidOperationException("Brak konfiguracji Jwt:Issuer.");
        var jwtAudience = jwtSection["Audience"]
            ?? throw new InvalidOperationException("Brak konfiguracji Jwt:Audience.");

        builder.Services
            .AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = jwtIssuer,
                    ValidAudience = jwtAudience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
                    ClockSkew = TimeSpan.FromMinutes(1)
                };
            });

        builder.Services.AddAuthorization();

        builder.Services.AddCors(options =>
        {
            options.AddPolicy("ReactFrontend", policy =>
            {
                policy
                    .WithOrigins("http://localhost:5173", "http://localhost:5174")
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .WithExposedHeaders("X-MiniProfiler-Ids", "Server-Timing");
            });
        });

        builder.Services.AddDataProtection();
        DependencyInjectionFactory.Resolve(builder.Services, builder.Configuration);

        builder.Services.AddHostedService<CourseMeetingsCompletionHostedService>();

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
            WorkerDictionarySeedData.Initialize(context);
            PortalFunctionSeedData.Initialize(context);
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "Wystąpił błąd podczas inicjalizacji danych.");
        }
    }

    private static void InitializeSystemParameterData(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;

        try
        {
            var context = services.GetRequiredService<SklepDbContext>();
            SystemParameterSeedData.Initialize(context);
            ScheduleStandardBlockSeedData.Initialize(context);
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "Wystapil blad podczas inicjalizacji parametrow systemu.");
        }
    }

    private static async Task InitializeIdentityData(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;

        try
        {
            var userManager = services.GetRequiredService<UserManager<User>>();
            var roleManager = services.GetRequiredService<RoleManager<Role>>();
            var context = services.GetRequiredService<SklepDbContext>();
            await IdentitySeedData.InitializeAsync(userManager, roleManager);
            await WorkerDemoSeedData.InitializeAsync(context, userManager);
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "Wystąpił błąd podczas inicjalizacji ról i użytkowników Identity.");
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
            app.UseSwagger();

            app.UseSwaggerUI(options =>
            {
                options.SwaggerEndpoint("/swagger/v1/swagger.json", "Sklep.Intranet v1");
            });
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

        UseCourseImageStaticFiles(app);

        if (app.Environment.IsDevelopment())
        {
            app.UseMiniProfiler();
        }

        app.UseCors("ReactFrontend");

        app.UseAuthentication();
        app.UseAuthorization();

        app.MapControllers();
    }

    private static void UseCourseImageStaticFiles(WebApplication app)
    {
        var storageService = app.Services.GetRequiredService<ICourseImageStorageService>();
        var storagePath = storageService.GetStorageRootPath();
        Directory.CreateDirectory(storagePath);

        app.UseStaticFiles(new StaticFileOptions
        {
            FileProvider = new PhysicalFileProvider(storagePath),
            RequestPath = storageService.PublicPath
        });
    }
}
