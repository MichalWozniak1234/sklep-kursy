namespace Sklep.Models.Requests.Auth;

public class MobileLoginTicketRequest
{
    public string State { get; set; } = string.Empty;
    public string CodeChallenge { get; set; } = string.Empty;
    public string RedirectUri { get; set; } = string.Empty;
}
