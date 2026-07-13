namespace Sklep.Interfaces.Services;

public interface ICourseImageLibraryStorageService
{
    string PublicPath { get; }

    string GetStorageRootPath();

    Task<string> SaveImageAsync(
        int categoryId,
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default);

    Task TryDeleteImageAsync(
        string? imageUrl,
        CancellationToken cancellationToken = default);
}
