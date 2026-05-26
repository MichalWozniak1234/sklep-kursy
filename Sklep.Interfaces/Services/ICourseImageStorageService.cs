namespace Sklep.Interfaces.Services;

public interface ICourseImageStorageService
{
    string PublicPath { get; }

    string GetStorageRootPath();

    Task<string> SaveCourseImageAsync(
        int courseId,
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default);

    Task TryDeleteCourseImageAsync(
        string? imageUrl,
        CancellationToken cancellationToken = default);
}
