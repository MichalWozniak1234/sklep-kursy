using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Sklep.Infrastructure;
using Sklep.Infrastructure.Repositories;
using Sklep.Infrastructure.Services;
using Sklep.Interfaces.Services;
using Sklep.Interfaces.Context;
using Sklep.Interfaces.Repositories;
using Sklep.Intranet.Security;
using Sklep.Models.Options;
using Sklep.Services.Services;

namespace Sklep.Intranet;

public static class DependencyInjectionFactory
{
    public static void Resolve(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<CourseImageOptions>(configuration.GetSection(CourseImageOptions.SectionName));
        services.Configure<JwtOptions>(configuration.GetSection(JwtOptions.SectionName));
        services.Configure<StudentEmailOptions>(configuration.GetSection(StudentEmailOptions.SectionName));
        services.Configure<EmployeeEmailOptions>(configuration.GetSection(EmployeeEmailOptions.SectionName));
        services.AddInstitutionalAccountProvisioning(configuration);
        services.AddSingleton<ICourseImageStorageService, CourseImageStorageService>();

        services.AddHttpContextAccessor();
        services.AddScoped<ICurrentUserContext, CurrentUserContext>();
        services.AddScoped<IRequestContext, HttpRequestContext>();
        services.AddScoped<ISecurityLogService, SecurityLogService>();
        services.AddScoped<IStudyPlanRepository, StudyPlanRepository>();
        services.AddScoped<IStudyPlanEnrollmentSyncService, StudyPlanEnrollmentSyncService>();
        services.AddScoped<ICourseGroupAssignmentService, CourseGroupAssignmentService>();
        services.AddScoped<IStudentEmailGenerator, StudentEmailGenerator>();
        services.AddScoped<IEmployeeEmailGenerator, EmployeeEmailGenerator>();
        services.AddScoped<IWorkerPortalAccountService, WorkerPortalAccountService>();
        services.AddScoped<ICustomerPromotionService, CustomerPromotionService>();
        services.AddScoped<IOrderFulfillmentService, OrderFulfillmentService>();
        services.AddScoped<IEmailNotificationService, LoggingEmailNotificationService>();
        services.AddScoped<IAuthRepository, AuthRepository>();
        services.AddScoped<IBuyerRepository, BuyerRepository>();
        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<IDepartmentRepository, DepartmentRepository>();
        services.AddScoped<IJobPositionRepository, JobPositionRepository>();
        services.AddScoped<IWorkerRepository, WorkerRepository>();
        services.AddScoped<IPortalFunctionRepository, PortalFunctionRepository>();
        services.AddScoped<IPortalContentRepository, PortalContentRepository>();
        services.AddScoped<ICourseDeliveryFormRepository, CourseDeliveryFormRepository>();
        services.AddScoped<ICourseGroupRepository, CourseGroupRepository>();
        services.AddScoped<ICourseRepository, CourseRepository>();
        services.AddScoped<IEnrollmentRepository, EnrollmentRepository>();
        services.AddScoped<ILecturerRepository, LecturerRepository>();
        services.AddScoped<ILecturerTitleRepository, LecturerTitleRepository>();
        services.AddScoped<IOrderItemRepository, OrderItemRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IPaymentRepository, PaymentRepository>();
        services.AddScoped<ISemesterRepository, SemesterRepository>();
        services.AddScoped<ISystemParameterRepository, SystemParameterRepository>();
        services.AddScoped<IStudentRepository, StudentRepository>();
        services.AddScoped<IStudentGroupRepository, StudentGroupRepository>();
        services.AddScoped<ISubjectRepository, SubjectRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IBuyerService, BuyerService>();
        services.AddScoped<IUserService, UserService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<IOrderItemService, OrderItemService>();
        services.AddScoped<IPaymentService, PaymentService>();
        services.AddScoped<IEnrollmentService, EnrollmentService>();
        services.AddScoped<ICourseGroupService, CourseGroupService>();
        services.AddScoped<IStudentGroupService, StudentGroupService>();
        services.AddScoped<ISubjectService, SubjectService>();
        services.AddScoped<ICourseService, CourseService>();
        services.AddScoped<Lazy<ICourseService>>(serviceProvider =>
            new Lazy<ICourseService>(serviceProvider.GetRequiredService<ICourseService>));
        services.AddScoped<IStudyPlanService, StudyPlanService>();
        services.AddScoped<ISemesterService, SemesterService>();
        services.AddScoped<ISystemParameterService, SystemParameterService>();
        services.AddScoped<IStudentService, StudentService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<IDepartmentService, DepartmentService>();
        services.AddScoped<IJobPositionService, JobPositionService>();
        services.AddScoped<IWorkerService, WorkerService>();
        services.AddScoped<IPortalFunctionService, PortalFunctionService>();
        services.AddScoped<IPortalContentService, PortalContentService>();
        services.AddScoped<Lazy<ICategoryService>>(serviceProvider =>
            new Lazy<ICategoryService>(serviceProvider.GetRequiredService<ICategoryService>));
        services.AddScoped<ILecturerService, LecturerService>();
        services.AddScoped<ILecturerTitleService, LecturerTitleService>();
        services.AddScoped<ICourseDeliveryFormService, CourseDeliveryFormService>();
        services.AddScoped<IDeliveryModeRepository, DeliveryModeRepository>();
        services.AddScoped<IDeliveryModeService, DeliveryModeService>();
        services.AddScoped<IUniversityRepository, UniversityRepository>();
        services.AddScoped<IUniversityService, UniversityService>();
        services.AddScoped<IFieldOfStudyRepository, FieldOfStudyRepository>();
        services.AddScoped<IFieldOfStudyService, FieldOfStudyService>();
        services.AddScoped<IStudyLanguageRepository, StudyLanguageRepository>();
        services.AddScoped<IStudyLanguageService, StudyLanguageService>();
        services.AddScoped<IStudyTypeRepository, StudyTypeRepository>();
        services.AddScoped<IStudyTypeService, StudyTypeService>();
        services.AddScoped<IFacultyRepository, FacultyRepository>();
        services.AddScoped<IFacultyService, FacultyService>();
        services.AddScoped<ISpecializationRepository, SpecializationRepository>();
        services.AddScoped<ISpecializationService, SpecializationService>();
        services.AddScoped<IStudyPlanGroupSyncService, StudyPlanGroupSyncService>();
        services.AddScoped<IScheduleWeekTypeRepository, ScheduleWeekTypeRepository>();
        services.AddScoped<IScheduleWeekTypeService, ScheduleWeekTypeService>();
        services.AddScoped<IRoomRepository, RoomRepository>();
        services.AddScoped<IRoomService, RoomService>();
        services.AddScoped<IScheduleHolidayRepository, ScheduleHolidayRepository>();
        services.AddScoped<IScheduleHolidayService, ScheduleHolidayService>();
        services.AddScoped<ITimeGridRepository, TimeGridRepository>();
        services.AddScoped<ITimeGridService, TimeGridService>();
        services.AddScoped<IScheduleRepository, ScheduleRepository>();
        services.AddScoped<IScheduleService, ScheduleService>();
        services.AddScoped<IScheduleExportService, ScheduleExportService>();
    }
}
