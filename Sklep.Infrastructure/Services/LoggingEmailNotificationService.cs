using Microsoft.Extensions.Logging;
using Sklep.Interfaces.Services;

namespace Sklep.Infrastructure.Services;

public class LoggingEmailNotificationService : IEmailNotificationService
{
    private readonly ILogger<LoggingEmailNotificationService> _logger;

    public LoggingEmailNotificationService(ILogger<LoggingEmailNotificationService> logger)
    {
        _logger = logger;
    }

    public Task SendStudentCredentialsEmailAsync(
        string recipientEmail,
        string institutionalEmail,
        string temporaryPassword,
        string portalLoginEmail,
        IReadOnlyList<string> courseTitles,
        string? accountActivationNote = null)
    {
        var courses = courseTitles.Count == 0
            ? "brak listy kursów"
            : string.Join(", ", courseTitles);

        _logger.LogInformation(
            """
            Wysłano powiadomienie studenckie (dev log).
            Do: {RecipientEmail}
            Login studencki (portal / Teams / Office): {InstitutionalEmail}
            Hasło tymczasowe: {TemporaryPassword}
            Email rejestracyjny Customer: {PortalLoginEmail}
            Kursy: {Courses}
            Uwaga aktywacji konta: {AccountActivationNote}
            Treść: osobne konto studenckie — logowanie do portalu mailem studenckim i hasłem tymczasowym. Konto Customer służy do zakupów dotychczasowym hasłem.
            """,
            recipientEmail,
            institutionalEmail,
            temporaryPassword,
            portalLoginEmail,
            courses,
            accountActivationNote ?? "brak");

        return Task.CompletedTask;
    }
}
