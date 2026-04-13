using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Sklep.Intranet
{
    public static class DependencyInjectionFactory
    {
        public static void Resolve(IServiceCollection services, IConfiguration configuration)
        {
            // Register application services here.
            // Currently there are no concrete service implementations in the
            // `Sklep.Services` and `Sklep.Interfaces` projects, so no registrations
            // are added. Add registrations like:
            // services.AddScoped<IMyService, MyService>();
        }
    }
}
