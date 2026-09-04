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
        InitializeCourseImageLibraryData(app);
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

        if (BackgroundJobSettings.AreBackgroundJobsEnabled)
        {
            builder.Services.AddHostedService<CourseMeetingsCompletionHostedService>();
            builder.Services.AddHostedService<StudentBillingHostedService>();
        }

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

            if (DemoSeedSettings.IsDemoSeedEnabled)
            {
                SeedData.Initialize(context);
            }
            else
            {
                services.GetRequiredService<ILogger<Program>>().LogInformation(
                    "Seed danych demonstracyjnych pominiety ({Variable}=false).",
                    DemoSeedSettings.EnvironmentVariableName);
            }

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
            SyllabusTemplateSeedData.Initialize(context);
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "Wystapil blad podczas inicjalizacji parametrow systemu.");
        }
    }

    private static void InitializeCourseImageLibraryData(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;

        try
        {
            var context = services.GetRequiredService<SklepDbContext>();
            var storageService = services.GetRequiredService<ICourseImageLibraryStorageService>();

            var sourceDirectory = ResolveInitialCourseImageSourceDirectory(app.Environment.ContentRootPath);

            if (!Directory.Exists(sourceDirectory))
            {
                return;
            }

            var categories = context.Categories
                .Where(category => !category.IsDeleted)
                .ToList();

            if (categories.Count == 0)
            {
                return;
            }

            var storageRoot = storageService.GetStorageRootPath();
            Directory.CreateDirectory(storageRoot);

            foreach (var sourceFilePath in Directory.GetFiles(sourceDirectory, "*.webp"))
            {
                var fileName = Path.GetFileName(sourceFilePath);
                var category = ResolveInitialCourseImageCategory(fileName, categories);
                if (category is null)
                {
                    continue;
                }

                var alreadyImported = context.CourseImageLibraryItems.Any(item =>
                    !item.IsDeleted &&
                    item.FileName == fileName &&
                    item.CategoryId == category.Id);

                if (alreadyImported)
                {
                    continue;
                }

                var categoryDirectory = Path.Combine(
                    storageRoot,
                    category.Id.ToString(CultureInfo.InvariantCulture));
                Directory.CreateDirectory(categoryDirectory);

                var destinationFilePath = Path.Combine(categoryDirectory, fileName);
                if (!File.Exists(destinationFilePath))
                {
                    File.Copy(sourceFilePath, destinationFilePath);
                }

                context.CourseImageLibraryItems.Add(new CourseImageLibraryItem
                {
                    FileName = fileName,
                    ImageUrl = $"{storageService.PublicPath}/{category.Id}/{fileName}",
                    CategoryId = category.Id,
                    IsActive = true,
                    IsAiGenerated = false
                });
            }

            context.SaveChanges();
        }
        catch (Exception ex)
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "Wystapil blad podczas inicjalizacji biblioteki zdjec kursow.");
        }
    }

    private static Category? ResolveInitialCourseImageCategory(
        string fileName,
        IReadOnlyCollection<Category> categories)
    {
        var normalizedFileName = fileName.ToLowerInvariant();

        if (normalizedFileName.Contains("informatyka", StringComparison.Ordinal) ||
            normalizedFileName.Contains("animacji", StringComparison.Ordinal))
        {
            return FindCategory(categories, "Programowanie") ?? categories.FirstOrDefault();
        }

        if (normalizedFileName.Contains("zarzadzania", StringComparison.Ordinal) ||
            normalizedFileName.Contains("business", StringComparison.Ordinal) ||
            normalizedFileName.Contains("office", StringComparison.Ordinal) ||
            normalizedFileName.Contains("krzeslach", StringComparison.Ordinal))
        {
            return FindCategory(categories, "Zarzadzanie IT") ?? categories.FirstOrDefault();
        }

        if (normalizedFileName.Contains("psychologii", StringComparison.Ordinal) ||
            normalizedFileName.Contains("pedagogiki", StringComparison.Ordinal))
        {
            return FindCategory(categories, "Analiza danych") ?? categories.FirstOrDefault();
        }

        return FindCategory(categories, "Sztuczna inteligencja") ?? categories.FirstOrDefault();
    }

    private static Category? FindCategory(IEnumerable<Category> categories, string name)
    {
        return categories.FirstOrDefault(category =>
            string.Equals(category.Name, name, StringComparison.OrdinalIgnoreCase));
    }

    private static string ResolveInitialCourseImageSourceDirectory(string contentRootPath)
    {
        var containerSeedDirectory = Path.Combine(
            contentRootPath,
            "SeedData/CourseImageLibrary");

        if (Directory.Exists(containerSeedDirectory))
        {
            return containerSeedDirectory;
        }

        return Path.GetFullPath(Path.Combine(
            contentRootPath,
            "../Frontend/Sklep.Intranet.Frontend/src/assets/ZdjeciaKursowSklepKursy"));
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
        UseCourseImageLibraryStaticFiles(app);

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

    private static void UseCourseImageLibraryStaticFiles(WebApplication app)
    {
        var storageService = app.Services.GetRequiredService<ICourseImageLibraryStorageService>();
        var storagePath = storageService.GetStorageRootPath();
        Directory.CreateDirectory(storagePath);

        app.UseStaticFiles(new StaticFileOptions
        {
            FileProvider = new PhysicalFileProvider(storagePath),
            RequestPath = storageService.PublicPath
        });
    }
}
