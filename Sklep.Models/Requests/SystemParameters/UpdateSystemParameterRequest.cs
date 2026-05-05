namespace Sklep.Models.Requests.SystemParameters;

public class UpdateSystemParameterRequest
{
    public int Id { get; set; }
    public string Value { get; set; } = string.Empty;
}
