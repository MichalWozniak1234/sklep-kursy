namespace Sklep.Interfaces.Services;

public interface IEmailNotificationService
{
    Task SendStudentCredentialsEmailAsync(
        string recipientEmail,
        string institutionalEmail,
        string temporaryPassword,
        string portalLoginEmail,
        IReadOnlyList<string> courseTitles,
        string? accountActivationNote = null);
}
