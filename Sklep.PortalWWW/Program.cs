using System.Globalization;
using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Identity;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;
using Sklep.PortalWWW.Security;

namespace Sklep.PortalWWW
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var app = BuildApplication(args);
            ValidateProductionConfiguration(app);
            ApplyAutomaticMigrations(app);
            InitializeDictionaryData(app);
            InitializeIdentityData(app).GetAwaiter().GetResult();
            ConfigureEnvironment(app);
            ConfigureHttpPipeline(app);
            app.Run();
        }

        private static WebApplication BuildApplication(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddControllers();
            builder.Services.Configure<RequestLocalizationOptions>(options =>
            {
                var supportedCultures = new[] { new CultureInfo("pl-PL") };

                options.DefaultRequestCulture = new RequestCulture("pl-PL");
                options.SupportedCultures = supportedCultures;
                options.SupportedUICultures = supportedCultures;
            });
            builder.Services.AddOpenApi();
            builder.Services.AddSwaggerGen(options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = "Sklep.PortalWWW",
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

            builder.Services.AddDbContext<SklepDbContext>(options =>
                options.UseSqlServer(
                    builder.Configuration.GetConnectionString("SklepDBContext")
                        ?? throw new InvalidOperationException("Nie znaleziono connection stringa 'SklepDBContext'."),
                    sqlOptions => sqlOptions.MigrationsAssembly("Sklep.Data")));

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
            var jwtKey = GetRequiredConfigurationValue(jwtSection, "Key", "Jwt:Key");
            var jwtIssuer = GetRequiredConfigurationValue(jwtSection, "Issuer", "Jwt:Issuer");
            var jwtAudience = GetRequiredConfigurationValue(jwtSection, "Audience", "Jwt:Audience");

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

            builder.Services.AddAuthorization(options =>
            {
                options.FallbackPolicy = new AuthorizationPolicyBuilder()
                    .RequireAuthenticatedUser()
                    .Build();
            });

            builder.Services.Configure<PortalCorsOptions>(builder.Configuration.GetSection(PortalCorsOptions.SectionName));
            builder.Services.Configure<PortalSecurityOptions>(
                builder.Configuration.GetSection(PortalSecurityOptions.SectionName));
            builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));

            builder.Services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

                options.AddPolicy("auth", httpContext =>
                {
                    var securityOptions = httpContext.RequestServices
                        .GetRequiredService<IOptions<PortalSecurityOptions>>()
                        .Value;

                    var partitionKey = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";

                    return RateLimitPartition.GetFixedWindowLimiter(
                        partitionKey,
                        _ => new FixedWindowRateLimiterOptions
                        {
                            PermitLimit = securityOptions.AuthPermitLimitPerWindow,
                            Window = TimeSpan.FromMinutes(securityOptions.AuthWindowMinutes),
                            QueueLimit = 0
                        });
                });
            });

            var corsOptions = builder.Configuration
                .GetSection(PortalCorsOptions.SectionName)
                .Get<PortalCorsOptions>() ?? new PortalCorsOptions();
            var allowedOrigins = corsOptions.AllowedOrigins
                .Where(origin => !string.IsNullOrWhiteSpace(origin))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray();

            if (allowedOrigins.Length == 0 && builder.Environment.IsDevelopment())
            {
                allowedOrigins = ["http://localhost:5174"];
            }

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("PortalFrontend", policy =>
                {
                    if (allowedOrigins.Length == 0)
                    {
                        throw new InvalidOperationException(
                            "Skonfiguruj sekcję Cors:AllowedOrigins przed uruchomieniem produkcyjnym.");
                    }

                    policy
                        .WithOrigins(allowedOrigins)
                        .AllowAnyHeader()
                        .AllowAnyMethod();
                });
            });

            builder.Services.AddDataProtection();
            DependencyInjectionFactory.Resolve(builder.Services, builder.Configuration);

            return builder.Build();
        }

        private static void ApplyAutomaticMigrations(WebApplication app)
        {
            if (string.Equals(
                    Environment.GetEnvironmentVariable("APPLY_MIGRATIONS"),
                    "false",
                    StringComparison.OrdinalIgnoreCase))
            {
                return;
            }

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
                logger.LogError(ex, "Wystapil blad podczas migracji bazy danych.");
            }
        }

        private static void InitializeDictionaryData(WebApplication app)
        {
            using var scope = app.Services.CreateScope();
            var services = scope.ServiceProvider;

            try
            {
                var context = services.GetRequiredService<SklepDbContext>();
                PortalFunctionSeedData.Initialize(context);
            }
            catch (Exception ex)
            {
                var logger = services.GetRequiredService<ILogger<Program>>();
                logger.LogError(ex, "Wystapil blad podczas inicjalizacji slownikow portalu.");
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
                logger.LogError(ex, "Wystapil blad podczas inicjalizacji rol i uzytkownikow Identity.");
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
                    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Sklep.PortalWWW v1");
                });
            }
        }

        private static void ConfigureHttpPipeline(WebApplication app)
        {
            app.UseRequestLocalization();

            var runningInContainer = Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_CONTAINER") == "true";

            if (!runningInContainer && !app.Environment.IsDevelopment())
            {
                app.UseHttpsRedirection();
            }

            UseCourseImageStaticFiles(app);
            UseCourseImageLibraryStaticFiles(app);
            UsePortalNewsImageStaticFiles(app);

            app.UseCors("PortalFrontend");
            app.UseMiddleware<SecurityHeadersMiddleware>();
            app.UseRateLimiter();
            app.UseAuthentication();
            app.UseMiddleware<PortalZoneMiddleware>();
            app.UseMiddleware<PortalFunctionMiddleware>();
            app.UseAuthorization();
            app.MapControllers();
        }

        private static void ValidateProductionConfiguration(WebApplication app)
        {
            if (app.Environment.IsDevelopment())
            {
                return;
            }

            var jwtKey = app.Configuration["Jwt:Key"];
            if (string.IsNullOrWhiteSpace(jwtKey) || jwtKey.Length < 32)
            {
                throw new InvalidOperationException(
                    "Produkcja wymaga silnego klucza Jwt:Key (min. 32 znaki).");
            }

            var corsOrigins = app.Configuration
                .GetSection($"{PortalCorsOptions.SectionName}:AllowedOrigins")
                .Get<string[]>() ?? [];
            if (corsOrigins.All(string.IsNullOrWhiteSpace))
            {
                throw new InvalidOperationException(
                    "Produkcja wymaga skonfigurowania Cors:AllowedOrigins.");
            }

            var webhookSecret = app.Configuration[$"{PortalSecurityOptions.SectionName}:PaymentWebhookSecret"];
            if (string.IsNullOrWhiteSpace(webhookSecret))
            {
                webhookSecret = Environment.GetEnvironmentVariable("STRIPE_WEBHOOK_SECRET");
            }
            if (string.IsNullOrWhiteSpace(webhookSecret))
            {
                throw new InvalidOperationException(
                    "Produkcja wymaga PortalSecurity:PaymentWebhookSecret albo STRIPE_WEBHOOK_SECRET.");
            }

            var paymentProvider = app.Configuration[$"{PortalCheckoutOptions.SectionName}:PaymentProvider"];
            if (string.Equals(paymentProvider, "stripe", StringComparison.OrdinalIgnoreCase))
            {
                var stripeSecretKey = app.Configuration[$"{PortalCheckoutOptions.SectionName}:StripeSecretKey"];
                if (string.IsNullOrWhiteSpace(stripeSecretKey))
                {
                    stripeSecretKey = Environment.GetEnvironmentVariable("STRIPE_SECRET_KEY");
                }
                if (string.IsNullOrWhiteSpace(stripeSecretKey))
                {
                    throw new InvalidOperationException(
                        "Produkcja wymaga PortalCheckout:StripeSecretKey albo STRIPE_SECRET_KEY dla provider stripe.");
                }
            }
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

        private static void UsePortalNewsImageStaticFiles(WebApplication app)
        {
            var storageService = app.Services.GetRequiredService<IPortalNewsImageStorageService>();
            var storagePath = storageService.GetStorageRootPath();
            Directory.CreateDirectory(storagePath);

            app.UseStaticFiles(new StaticFileOptions
            {
                FileProvider = new PhysicalFileProvider(storagePath),
                RequestPath = storageService.PublicPath
            });
        }

        private static string GetRequiredConfigurationValue(
            IConfiguration configuration,
            string key,
            string displayName)
        {
            var value = configuration[key];
            if (string.IsNullOrWhiteSpace(value))
            {
                throw new InvalidOperationException($"Brak konfiguracji {displayName}.");
            }

            return value;
        }
    }
}
