namespace Sklep.Models.Options;

public class EmailNotificationOptions
{
    public const string SectionName = "EmailNotification";

    /// <summary>
    /// Zapisuje treść maili do App_Data/email-outbox (dev — łatwy podgląd bez SMTP).
    /// </summary>
    public bool WriteOutboxFiles { get; set; } = true;
}
