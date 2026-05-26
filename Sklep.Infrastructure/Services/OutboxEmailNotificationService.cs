using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;

namespace Sklep.Infrastructure.Services;

public class OutboxEmailNotificationService : IEmailNotificationService
{
    private readonly ILogger<OutboxEmailNotificationService> _logger;
    private readonly EmailNotificationOptions _options;
    private readonly IHostEnvironment _hostEnvironment;

    public OutboxEmailNotificationService(
        ILogger<OutboxEmailNotificationService> logger,
        IOptions<EmailNotificationOptions> options,
        IHostEnvironment hostEnvironment)
    {
        _logger = logger;
        _options = options.Value;
        _hostEnvironment = hostEnvironment;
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

        var body = $"""
            Do: {recipientEmail}
            Login studencki (portal / Teams / Office): {institutionalEmail}
            Hasło tymczasowe: {temporaryPassword}
            Email rejestracyjny (konto Customer): {portalLoginEmail}
            Kursy: {courses}
            Uwaga: {accountActivationNote ?? "brak"}

            Utworzono osobne konto studenckie powiązane z Twoim kontem Customer.
            Zaloguj się do portalu mailem studenckim ({institutionalEmail}) i hasłem tymczasowym z tej wiadomości.
            Na konto Customer ({portalLoginEmail}) logujesz się dotychczasowym hasłem — służy do zakupów i faktur.
            Mail studencki służy też do Microsoft Teams i pakietu Office.
            """;

        _logger.LogWarning(
            """
            === POWIADOMIENIE STUDENCKIE ===
            {Body}
            ==============================
            """,
            body);

        if (_options.WriteOutboxFiles)
        {
            var directory = Path.Combine(_hostEnvironment.ContentRootPath, "App_Data", "email-outbox");
            Directory.CreateDirectory(directory);

            var safeRecipient = string.Concat(recipientEmail.Select(character =>
                Path.GetInvalidFileNameChars().Contains(character) ? '_' : character));
            var filePath = Path.Combine(
                directory,
                $"{DateTime.UtcNow:yyyyMMddHHmmssfff}_{safeRecipient}.txt");

            File.WriteAllText(filePath, body);
            _logger.LogWarning("Kopia maila zapisana w pliku: {EmailOutboxPath}", filePath);
        }

        return Task.CompletedTask;
    }
}
