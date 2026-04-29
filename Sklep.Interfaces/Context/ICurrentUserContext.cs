namespace Sklep.Interfaces.Context;

public interface ICurrentUserContext
{
    bool IsAuthenticated { get; }
    string? UserId { get; }
    string? Email { get; }
}
