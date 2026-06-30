namespace Sklep.Models.Requests.Auth;

public class MobileLoginExchangeRequest
{
    public string Code { get; set; } = string.Empty;
    public string CodeVerifier { get; set; } = string.Empty;
}
