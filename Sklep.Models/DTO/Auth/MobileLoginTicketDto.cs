namespace Sklep.Models.DTO.Auth;

public class MobileLoginTicketDto
{
    public string Code { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string RedirectUri { get; set; } = string.Empty;
    public DateTime ExpiresAtUtc { get; set; }
}
