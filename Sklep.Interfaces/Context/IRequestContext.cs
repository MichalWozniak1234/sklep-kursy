namespace Sklep.Interfaces.Context;

public interface IRequestContext
{
    string? IpAddress { get; }
    string? UserAgent { get; }
}
