using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Sklep.Infrastructure.Services;
using Sklep.Infrastructure.Services.InstitutionalAccounts;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;

namespace Sklep.Infrastructure;

public static class InstitutionalAccountServiceCollectionExtensions
{
    public static IServiceCollection AddInstitutionalAccountProvisioning(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.Configure<Microsoft365Options>(configuration.GetSection(Microsoft365Options.SectionName));
        services.AddScoped<InstitutionalAccountPasswordProtector>();
        services.AddScoped<PendingInstitutionalAccountProvisioner>();
        services.AddScoped<IMicrosoftGraphInstitutionalAccountProvisioner, MicrosoftGraphInstitutionalAccountProvisioner>();
        services.AddScoped<IInstitutionalAccountProvisioningService, InstitutionalAccountProvisioningService>();

        return services;
    }
}
