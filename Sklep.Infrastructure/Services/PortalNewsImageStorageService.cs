using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Sklep.Interfaces.Services;
using Sklep.Models.Options;

namespace Sklep.Infrastructure.Services;

public class PortalNewsImageStorageService : IPortalNewsImageStorageService
{
    private static readonly Dictionary<string, string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp",
    };

    private readonly PortalNewsImageOptions _options;
    private readonly string _storageRoot;

    public PortalNewsImageStorageService(IOptions<PortalNewsImageOptions> options, IHostEnvironment environment)
    {
        _options = options.Value;
        _storageRoot = Path.GetFullPath(
            Path.IsPathRooted(_options.StoragePath)
                ? _options.StoragePath
                : Path.Combine(environment.ContentRootPath, _options.StoragePath));
    }

    public string PublicPath => NormalizePublicPath(_options.PublicPath);

    public string GetStorageRootPath() => _storageRoot;

    public async Task<string> SaveImageAsync(
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default)
    {
        if (!AllowedContentTypes.TryGetValue(contentType, out var extension))
        {
            throw new InvalidOperationException("Dozwolone formaty zdjecia to JPG, PNG i WEBP.");
        }

        if (content.CanSeek && content.Length > _options.MaxFileSizeBytes)
        {
            throw new InvalidOperationException("Plik jest zbyt duzy. Maksymalny rozmiar to 5 MB.");
        }

        Directory.CreateDirectory(_storageRoot);

        var dateDirectory = DateTime.UtcNow.ToString("yyyyMMdd");
        var fullDirectory = Path.Combine(_storageRoot, dateDirectory);
        Directory.CreateDirectory(fullDirectory);

        var storedFileName = $"{Guid.NewGuid():N}{extension}";
        var fullPath = Path.Combine(fullDirectory, storedFileName);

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

        return $"{PublicPath}/{dateDirectory}/{storedFileName}";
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
