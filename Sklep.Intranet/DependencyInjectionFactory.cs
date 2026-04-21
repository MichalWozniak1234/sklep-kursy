using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Sklep.Interfaces.Services;
using Sklep.Services.Services;

namespace Sklep.Intranet
{
    public static class DependencyInjectionFactory
    {
        public static void Resolve(IServiceCollection services, IConfiguration configuration)
        {
            services.AddScoped<IAuthService, AuthService>();
            services.AddScoped<IBuyerService, BuyerService>();
            services.AddScoped<IUserService, UserService>();
            services.AddScoped<IOrderService, OrderService>();
            services.AddScoped<IOrderItemService, OrderItemService>();
            services.AddScoped<IPaymentService, PaymentService>();
            services.AddScoped<IEnrollmentService, EnrollmentService>();
            services.AddScoped<ISubjectService, SubjectService>();
            services.AddScoped<ICourseService, CourseService>();
            services.AddScoped<Lazy<ICourseService>>(serviceProvider =>
                new Lazy<ICourseService>(serviceProvider.GetRequiredService<ICourseService>));
            services.AddScoped<ISemesterService, SemesterService>();
            services.AddScoped<ICategoryService, CategoryService>();
            services.AddScoped<Lazy<ICategoryService>>(serviceProvider =>
                new Lazy<ICategoryService>(serviceProvider.GetRequiredService<ICategoryService>));
            services.AddScoped<ILecturerService, LecturerService>();
            services.AddScoped<ICourseDeliveryFormService, CourseDeliveryFormService>();
        }
    }
}
