namespace Sklep.Interfaces.Services;

public interface IPortalNewsImageStorageService
{
    string PublicPath { get; }

    string GetStorageRootPath();

    Task<string> SaveImageAsync(
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default);
}
