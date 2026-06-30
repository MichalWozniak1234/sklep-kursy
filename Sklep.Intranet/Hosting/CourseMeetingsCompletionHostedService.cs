using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Intranet.Hosting;

public sealed class CourseMeetingsCompletionHostedService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<CourseMeetingsCompletionHostedService> _logger;

    public CourseMeetingsCompletionHostedService(
        IServiceProvider serviceProvider,
        ILogger<CourseMeetingsCompletionHostedService> logger)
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
                var db = scope.ServiceProvider.GetRequiredService<SklepDbContext>();
                var now = DateTime.Now;
                await db.CourseMeetings
                    .Where(m => m.Status == CourseMeetingStatus.Scheduled && m.EndAt < now)
                    .ExecuteUpdateAsync(
                        s => s.SetProperty(m => m.Status, CourseMeetingStatus.Completed),
                        stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Błąd podczas ustawiania statusu Completed dla zakończonych spotkań.");
            }

            try
            {
                await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);
            }
            catch (TaskCanceledException)
            {
                break;
            }
        }
    }
}
