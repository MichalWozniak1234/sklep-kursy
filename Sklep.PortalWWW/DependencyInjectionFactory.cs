using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Sklep.Infrastructure.Repositories;
using Sklep.Infrastructure.Services;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;
using Sklep.Services.Services;

namespace Sklep.PortalWWW;

public static class DependencyInjectionFactory
{
    public static void Resolve(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<CourseImageOptions>(configuration.GetSection(CourseImageOptions.SectionName));
        services.AddSingleton<ICourseImageStorageService, CourseImageStorageService>();

        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<ICourseRepository, CourseRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<ICourseGroupAssignmentService, CourseGroupAssignmentService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<ICourseService, CourseService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<Lazy<ICategoryService>>(serviceProvider =>
            new Lazy<ICategoryService>(serviceProvider.GetRequiredService<ICategoryService>));
        services.AddScoped<Lazy<ICourseService>>(serviceProvider =>
            new Lazy<ICourseService>(serviceProvider.GetRequiredService<ICourseService>));
    }
}
