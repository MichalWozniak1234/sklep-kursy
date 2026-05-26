using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;

namespace Sklep.Infrastructure.Services;

public class CourseImageStorageService : ICourseImageStorageService
{
    private static readonly Dictionary<string, string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp",
    };

    private readonly CourseImageOptions _options;
    private readonly string _storageRoot;

    public CourseImageStorageService(IOptions<CourseImageOptions> options, IHostEnvironment environment)
    {
        _options = options.Value;
        _storageRoot = Path.GetFullPath(
            Path.IsPathRooted(_options.StoragePath)
                ? _options.StoragePath
                : Path.Combine(environment.ContentRootPath, _options.StoragePath));
    }

    public string PublicPath => NormalizePublicPath(_options.PublicPath);

    public string GetStorageRootPath() => _storageRoot;

    public async Task<string> SaveCourseImageAsync(
        int courseId,
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default)
    {
        if (courseId <= 0)
        {
            throw new InvalidOperationException("Identyfikator kursu jest nieprawidlowy.");
        }

        if (!AllowedContentTypes.TryGetValue(contentType, out var extension))
        {
            throw new InvalidOperationException("Dozwolone formaty zdjecia to JPG, PNG i WEBP.");
        }

        if (content.CanSeek && content.Length > _options.MaxFileSizeBytes)
        {
            throw new InvalidOperationException("Plik jest zbyt duzy. Maksymalny rozmiar to 5 MB.");
        }

        Directory.CreateDirectory(_storageRoot);

        var courseDirectory = Path.Combine(_storageRoot, courseId.ToString());
        Directory.CreateDirectory(courseDirectory);

        foreach (var existingFile in Directory.GetFiles(courseDirectory))
        {
            File.Delete(existingFile);
        }

        var storedFileName = $"{Guid.NewGuid():N}{extension}";
        var fullPath = Path.Combine(courseDirectory, storedFileName);

        await using (var output = File.Create(fullPath))
        {
            await content.CopyToAsync(output, cancellationToken);
        }

        var fileInfo = new FileInfo(fullPath);
        if (fileInfo.Length > _options.MaxFileSizeBytes)
        {
            File.Delete(fullPath);
            throw new InvalidOperationException("Plik jest zbyt duzy. Maksymalny rozmiar to 5 MB.");
        }

        return $"{PublicPath}/{courseId}/{storedFileName}";
    }

    public Task TryDeleteCourseImageAsync(string? imageUrl, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
        {
            return Task.CompletedTask;
        }

        var relativePath = GetRelativePathFromPublicUrl(imageUrl.Trim());
        if (relativePath is null)
        {
            return Task.CompletedTask;
        }

        var fullPath = Path.Combine(_storageRoot, relativePath);
        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }

        return Task.CompletedTask;
    }

    private string? GetRelativePathFromPublicUrl(string imageUrl)
    {
        var normalizedPublicPath = PublicPath;

        if (!imageUrl.StartsWith(normalizedPublicPath, StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        var relativePath = imageUrl[normalizedPublicPath.Length..].TrimStart('/');
        if (relativePath.Contains("..", StringComparison.Ordinal))
        {
            return null;
        }

        return relativePath;
    }

    private static string NormalizePublicPath(string publicPath)
    {
        var normalized = publicPath.Trim();
        if (!normalized.StartsWith('/'))
        {
            normalized = $"/{normalized}";
        }

        return normalized.TrimEnd('/');
    }
}
