using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Sklep.Infrastructure;
using Sklep.Infrastructure.Repositories;
using Sklep.Infrastructure.Services;
using Sklep.Interfaces.Context;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.PortalWWW.Services;
using Sklep.Services.Schedule;
using Sklep.Models.Options;
using Sklep.PortalWWW.Security;
using Sklep.Services.Services;

namespace Sklep.PortalWWW;

public static class DependencyInjectionFactory
{
    public static void Resolve(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<CourseImageOptions>(configuration.GetSection(CourseImageOptions.SectionName));
        services.Configure<CourseImageLibraryOptions>(configuration.GetSection(CourseImageLibraryOptions.SectionName));
        services.Configure<PortalNewsImageOptions>(configuration.GetSection(PortalNewsImageOptions.SectionName));
        services.Configure<CourseAttachmentOptions>(configuration.GetSection(CourseAttachmentOptions.SectionName));
        services.Configure<OpenAIOptions>(configuration.GetSection(OpenAIOptions.SectionName));
        services.Configure<StudentEmailOptions>(configuration.GetSection(StudentEmailOptions.SectionName));
        services.Configure<PortalCheckoutOptions>(configuration.GetSection(PortalCheckoutOptions.SectionName));
        services.Configure<InvoiceOptions>(configuration.GetSection(InvoiceOptions.SectionName));
        services.Configure<PortalCorsOptions>(configuration.GetSection(PortalCorsOptions.SectionName));
        services.Configure<PortalSecurityOptions>(configuration.GetSection(PortalSecurityOptions.SectionName));
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));
        services.Configure<EmailNotificationOptions>(configuration.GetSection(EmailNotificationOptions.SectionName));
        services.AddInstitutionalAccountProvisioning(configuration);
        services.AddSingleton<ICourseImageStorageService, CourseImageStorageService>();
        services.AddSingleton<ICourseImageLibraryStorageService, CourseImageLibraryStorageService>();
        services.AddSingleton<IPortalNewsImageStorageService, PortalNewsImageStorageService>();
        services.AddSingleton<ICourseAttachmentStorageService, CourseAttachmentStorageService>();
        services.AddScoped<ICourseAttachmentAccessService, CourseAttachmentAccessService>();

        services.AddHttpContextAccessor();
        services.AddScoped<PortalZoneContext>();
        services.AddScoped<PortalFunctionContext>();
        services.AddScoped<ICurrentUserContext, CurrentUserContext>();
        services.AddScoped<IRequestContext, HttpRequestContext>();
        services.AddScoped<ISecurityLogService, SecurityLogService>();
        services.AddScoped<IStudyPlanEnrollmentSyncService, StudyPlanEnrollmentSyncService>();
        services.AddScoped<ICourseGroupAssignmentService, CourseGroupAssignmentService>();
        services.AddScoped<IStudentEmailGenerator, StudentEmailGenerator>();
        services.AddScoped<ICustomerPromotionService, CustomerPromotionService>();
        services.AddScoped<IOrderFulfillmentService, OrderFulfillmentService>();
        services.AddScoped<IStudentBillingService, StudentBillingService>();
        services.AddScoped<IEmailNotificationService, OutboxEmailNotificationService>();
        services.AddScoped<StripeCheckoutService>();
        services.AddScoped<IAuthRepository, AuthRepository>();
        services.AddScoped<IPortalContentRepository, PortalContentRepository>();
        services.AddScoped<IPortalNotificationRepository, PortalNotificationRepository>();
        services.AddScoped<IPortalFunctionRepository, PortalFunctionRepository>();
        services.AddScoped<IBuyerRepository, BuyerRepository>();
        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<ICourseImageLibraryRepository, CourseImageLibraryRepository>();
        services.AddScoped<ICourseRepository, CourseRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IInvoiceRepository, InvoiceRepository>();
        services.AddScoped<IEnrollmentRepository, EnrollmentRepository>();
        services.AddScoped<IPortalLecturerCourseRepository, PortalLecturerCourseRepository>();
        services.AddScoped<IPortalLecturerMeetingRepository, PortalLecturerMeetingRepository>();
        services.AddScoped<IPortalLecturerGradeRepository, PortalLecturerGradeRepository>();
        services.AddScoped<IPortalStudentMeetingRepository, PortalStudentMeetingRepository>();
        services.AddScoped<IPortalScheduleRepository, PortalScheduleRepository>();
        services.AddScoped<IPortalStudentGradeRepository, PortalStudentGradeRepository>();
        services.AddScoped<IPortalLecturerTaskRepository, PortalLecturerTaskRepository>();
        services.AddScoped<IPortalStudentTaskRepository, PortalStudentTaskRepository>();
        services.AddScoped<IPortalLecturerTestRepository, PortalLecturerTestRepository>();
        services.AddScoped<IPortalCourseMaterialRepository, PortalCourseMaterialRepository>();
        services.AddScoped<IPortalCourseSyllabusRepository, PortalCourseSyllabusRepository>();
        services.AddScoped<IPortalStudyPlanRepository, PortalStudyPlanRepository>();
        services.AddMemoryCache();
        services.AddScoped<ISystemParameterRepository, SystemParameterRepository>();
        services.AddScoped<IScheduleStandardBlockRepository, ScheduleStandardBlockRepository>();
        services.AddScoped<IScheduleSettingsProvider, ScheduleSettingsProvider>();
        services.AddScoped<IStudentRepository, StudentRepository>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IPortalContentService, PortalContentService>();
        services.AddScoped<IPortalNotificationService, PortalNotificationService>();
        services.AddScoped<IPortalFunctionService, PortalFunctionService>();
        services.AddScoped<IBuyerService, BuyerService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddHttpClient<ICourseAiImageService, CourseAiImageService>();
        services.AddScoped<ICourseService, CourseService>();
        services.AddScoped<ICourseImageLibraryService, CourseImageLibraryService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<IInvoiceService, InvoiceService>();
        services.AddScoped<IPortalMyCoursesService, PortalMyCoursesService>();
        services.AddScoped<IPortalLecturerCoursesService, PortalLecturerCoursesService>();
        services.AddScoped<IPortalLecturerMeetingService, PortalLecturerMeetingService>();
        services.AddScoped<IPortalLecturerGradeService, PortalLecturerGradeService>();
        services.AddScoped<IPortalStudentMeetingService, PortalStudentMeetingService>();
        services.AddScoped<IPortalStudentGradeService, PortalStudentGradeService>();
        services.AddScoped<IPortalScheduleService, PortalScheduleService>();
        services.AddScoped<IPortalLecturerTaskService, PortalLecturerTaskService>();
        services.AddScoped<IPortalStudentTaskService, PortalStudentTaskService>();
        services.AddScoped<IPortalLecturerTestService, PortalLecturerTestService>();
        services.AddScoped<IPortalCourseMaterialService, PortalCourseMaterialService>();
        services.AddScoped<IPortalCourseSyllabusService, PortalCourseSyllabusService>();
        services.AddScoped<IPortalStudyPlanService, PortalStudyPlanService>();
        services.AddScoped<Lazy<ICategoryService>>(serviceProvider =>
            new Lazy<ICategoryService>(serviceProvider.GetRequiredService<ICategoryService>));
        services.AddScoped<Lazy<ICourseService>>(serviceProvider =>
            new Lazy<ICourseService>(serviceProvider.GetRequiredService<ICourseService>));
    }
}
