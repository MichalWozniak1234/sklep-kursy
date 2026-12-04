using Sklep.Interfaces.Services;

namespace Sklep.Intranet.Hosting;

public sealed class StudentBillingHostedService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<StudentBillingHostedService> _logger;

    public StudentBillingHostedService(
        IServiceProvider serviceProvider,
        ILogger<StudentBillingHostedService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _serviceProvider.CreateScope();
                var billing = scope.ServiceProvider.GetRequiredService<IStudentBillingService>();
                var created = await billing.GenerateDueChargesAsync(DateTime.UtcNow, stoppingToken);
                if (created > 0)
                {
                    _logger.LogInformation("Utworzono {Count} rat czesnego.", created);
                }
            }
            catch (Exception exception)
            {
                _logger.LogError(exception, "Błąd automatycznego naliczania czesnego.");
            }

            try
            {
                await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
            }
            catch (TaskCanceledException)
            {
                break;
            }
        }
    }
}
