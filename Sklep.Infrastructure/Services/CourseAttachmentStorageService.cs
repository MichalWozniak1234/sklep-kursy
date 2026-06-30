using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Options;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseAttachments;
using Sklep.Models.Options;

namespace Sklep.Infrastructure.Services;

public class CourseAttachmentStorageService : ICourseAttachmentStorageService
{
    private static readonly Dictionary<string, string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        ["application/pdf"] = ".pdf",
        ["application/msword"] = ".doc",
        ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"] = ".docx",
        ["application/vnd.ms-excel"] = ".xls",
        ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"] = ".xlsx",
        ["application/vnd.ms-powerpoint"] = ".ppt",
        ["application/vnd.openxmlformats-officedocument.presentationml.presentation"] = ".pptx",
        ["application/zip"] = ".zip",
        ["application/x-zip-compressed"] = ".zip",
        ["text/plain"] = ".txt",
        ["image/jpeg"] = ".jpg",
        ["image/png"] = ".png",
        ["image/webp"] = ".webp",
    };

    private static readonly Dictionary<string, string> ExtensionContentTypes =
        new(StringComparer.OrdinalIgnoreCase)
        {
            [".pdf"] = "application/pdf",
            [".doc"] = "application/msword",
            [".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            [".xls"] = "application/vnd.ms-excel",
            [".xlsx"] = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            [".ppt"] = "application/vnd.ms-powerpoint",
            [".pptx"] = "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            [".zip"] = "application/zip",
            [".txt"] = "text/plain",
            [".jpg"] = "image/jpeg",
            [".png"] = "image/png",
            [".webp"] = "image/webp",
        };

    private readonly CourseAttachmentOptions _options;
    private readonly string _storageRoot;

    public CourseAttachmentStorageService(
        IOptions<CourseAttachmentOptions> options,
        IHostEnvironment environment)
    {
        _options = options.Value;
        _storageRoot = Path.GetFullPath(
            Path.IsPathRooted(_options.StoragePath)
                ? _options.StoragePath
                : Path.Combine(environment.ContentRootPath, _options.StoragePath));
    }

    public string PublicPath => NormalizePublicPath(_options.PublicPath);

    public string GetStorageRootPath() => _storageRoot;

    public Task<(string Url, string StoredFileName)> SaveAdditionalAttachmentAsync(
        int courseId,
        string category,
        int entityId,
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default) =>
        SaveAttachmentInternalAsync(
            courseId,
            category,
            entityId,
            content,
            contentType,
            originalFileName,
            replaceExisting: false,
            cancellationToken);

    public async Task<(string Url, string StoredFileName)> SaveAttachmentAsync(
        int courseId,
        string category,
        int entityId,
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default) =>
        await SaveAttachmentInternalAsync(
            courseId,
            category,
            entityId,
            content,
            contentType,
            originalFileName,
            replaceExisting: true,
            cancellationToken);

    private async Task<(string Url, string StoredFileName)> SaveAttachmentInternalAsync(
        int courseId,
        string category,
        int entityId,
        Stream content,
        string contentType,
        string originalFileName,
        bool replaceExisting,
        CancellationToken cancellationToken = default)
    {
        if (courseId <= 0 || entityId <= 0)
        {
            throw new InvalidOperationException("Identyfikatory kursu i elementu są nieprawidłowe.");
        }

        if (!AllowedContentTypes.TryGetValue(contentType, out var extension))
        {
            throw new InvalidOperationException(
                "Niedozwolony typ pliku. Dozwolone formaty: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, ZIP, TXT, JPG, PNG, WEBP.");
        }

        if (content.CanSeek && content.Length > _options.MaxFileSizeBytes)
        {
            throw new InvalidOperationException("Plik jest zbyt duży. Maksymalny rozmiar to 20 MB.");
        }

        var normalizedCategory = NormalizeCategory(category);
        var entityDirectory = Path.Combine(
            _storageRoot,
            courseId.ToString(),
            normalizedCategory,
            entityId.ToString());
        Directory.CreateDirectory(entityDirectory);

        if (replaceExisting)
        {
            foreach (var existingFile in Directory.GetFiles(entityDirectory))
            {
                File.Delete(existingFile);
            }
        }

        var storedFileName = $"{Guid.NewGuid():N}{extension}";
        var fullPath = Path.Combine(entityDirectory, storedFileName);

        await using (var output = File.Create(fullPath))
        {
            await content.CopyToAsync(output, cancellationToken);
        }

        var fileInfo = new FileInfo(fullPath);
        if (fileInfo.Length > _options.MaxFileSizeBytes)
        {
            File.Delete(fullPath);
            throw new InvalidOperationException("Plik jest zbyt duży. Maksymalny rozmiar to 20 MB.");
        }

        var displayName = string.IsNullOrWhiteSpace(originalFileName)
            ? storedFileName
            : Path.GetFileName(originalFileName);

        var url =
            $"{PublicPath}/{courseId}/{normalizedCategory}/{entityId}/{storedFileName}";

        return (url, displayName);
    }

    public Task TryDeleteAttachmentAsync(string? attachmentUrl, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(attachmentUrl))
        {
            return Task.CompletedTask;
        }

        var relativePath = GetRelativePathFromPublicUrl(attachmentUrl.Trim());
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

    public CourseAttachmentPathDto? TryParsePublicUrl(string? attachmentUrl)
    {
        var relativePath = GetRelativePathFromPublicUrl(attachmentUrl?.Trim() ?? string.Empty);
        if (relativePath is null)
        {
            return null;
        }

        var segments = relativePath.Split('/', StringSplitOptions.RemoveEmptyEntries);
        if (segments.Length != 4)
        {
            return null;
        }

        if (!int.TryParse(segments[0], out var courseId) ||
            !int.TryParse(segments[2], out var entityId))
        {
            return null;
        }

        if (courseId <= 0 || entityId <= 0 || string.IsNullOrWhiteSpace(segments[3]))
        {
            return null;
        }

        return new CourseAttachmentPathDto
        {
            CourseId = courseId,
            Category = segments[1],
            EntityId = entityId,
            StoredFileName = segments[3]
        };
    }

    public Task<(Stream Content, string FileName, string ContentType)?> TryOpenAttachmentAsync(
        string attachmentUrl,
        CancellationToken cancellationToken = default)
    {
        var parsedPath = TryParsePublicUrl(attachmentUrl);
        if (parsedPath is null)
        {
            return Task.FromResult<(Stream Content, string FileName, string ContentType)?>(null);
        }

        var relativePath = GetRelativePathFromPublicUrl(attachmentUrl.Trim());
        if (relativePath is null)
        {
            return Task.FromResult<(Stream Content, string FileName, string ContentType)?>(null);
        }

        var fullPath = Path.Combine(_storageRoot, relativePath);
        if (!File.Exists(fullPath))
        {
            return Task.FromResult<(Stream Content, string FileName, string ContentType)?>(null);
        }

        var extension = Path.GetExtension(parsedPath.StoredFileName);
        if (!ExtensionContentTypes.TryGetValue(extension, out var contentType))
        {
            contentType = "application/octet-stream";
        }

        Stream content = File.OpenRead(fullPath);
        return Task.FromResult<(Stream Content, string FileName, string ContentType)?>(
            (content, parsedPath.StoredFileName, contentType));
    }

    private string? GetRelativePathFromPublicUrl(string attachmentUrl)
    {
        var normalizedPublicPath = PublicPath;
        if (!attachmentUrl.StartsWith(normalizedPublicPath, StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        var relativePath = attachmentUrl[normalizedPublicPath.Length..].TrimStart('/');
        if (relativePath.Contains("..", StringComparison.Ordinal))
        {
            return null;
        }

        return relativePath;
    }

    private static string NormalizeCategory(string category)
    {
        var normalized = category.Trim().ToLowerInvariant();
        return string.IsNullOrWhiteSpace(normalized) ? "misc" : normalized;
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
