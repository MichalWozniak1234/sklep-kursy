using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Sklep.Infrastructure;
using Sklep.Infrastructure.Repositories;
using Sklep.Infrastructure.Services;
using Sklep.Interfaces.Context;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;
using Sklep.PortalWWW.Security;
using Sklep.Services.Services;

namespace Sklep.PortalWWW;

public static class DependencyInjectionFactory
{
    public static void Resolve(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<CourseImageOptions>(configuration.GetSection(CourseImageOptions.SectionName));
        services.Configure<StudentEmailOptions>(configuration.GetSection(StudentEmailOptions.SectionName));
        services.Configure<PortalCheckoutOptions>(configuration.GetSection(PortalCheckoutOptions.SectionName));
        services.Configure<EmailNotificationOptions>(configuration.GetSection(EmailNotificationOptions.SectionName));
        services.AddInstitutionalAccountProvisioning(configuration);
        services.AddSingleton<ICourseImageStorageService, CourseImageStorageService>();

        services.AddHttpContextAccessor();
        services.AddScoped<PortalZoneContext>();
        services.AddScoped<ICurrentUserContext, CurrentUserContext>();
        services.AddScoped<IRequestContext, HttpRequestContext>();
        services.AddScoped<ISecurityLogService, SecurityLogService>();
        services.AddScoped<ICourseGroupAssignmentService, CourseGroupAssignmentService>();
        services.AddScoped<IStudentEmailGenerator, StudentEmailGenerator>();
        services.AddScoped<ICustomerPromotionService, CustomerPromotionService>();
        services.AddScoped<IOrderFulfillmentService, OrderFulfillmentService>();
        services.AddScoped<IEmailNotificationService, OutboxEmailNotificationService>();
        services.AddScoped<IAuthRepository, AuthRepository>();
        services.AddScoped<IBuyerRepository, BuyerRepository>();
        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<ICourseRepository, CourseRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IEnrollmentRepository, EnrollmentRepository>();
        services.AddScoped<IPortalLecturerCourseRepository, PortalLecturerCourseRepository>();
        services.AddScoped<IPortalLecturerMeetingRepository, PortalLecturerMeetingRepository>();
        services.AddScoped<IPortalStudentMeetingRepository, PortalStudentMeetingRepository>();
        services.AddScoped<IStudentRepository, StudentRepository>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IBuyerService, BuyerService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<ICourseService, CourseService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<IPortalMyCoursesService, PortalMyCoursesService>();
        services.AddScoped<IPortalLecturerCoursesService, PortalLecturerCoursesService>();
        services.AddScoped<IPortalLecturerMeetingService, PortalLecturerMeetingService>();
        services.AddScoped<IPortalStudentMeetingService, PortalStudentMeetingService>();
        services.AddScoped<Lazy<ICategoryService>>(serviceProvider =>
            new Lazy<ICategoryService>(serviceProvider.GetRequiredService<ICategoryService>));
        services.AddScoped<Lazy<ICourseService>>(serviceProvider =>
            new Lazy<ICourseService>(serviceProvider.GetRequiredService<ICourseService>));
    }
}
