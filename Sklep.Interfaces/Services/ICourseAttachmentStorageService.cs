namespace Sklep.Interfaces.Services;

using Sklep.Models.DTO.CourseAttachments;

public interface ICourseAttachmentStorageService
{
    string PublicPath { get; }

    string GetStorageRootPath();

    Task<(string Url, string StoredFileName)> SaveAttachmentAsync(
        int courseId,
        string category,
        int entityId,
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default);

    Task<(string Url, string StoredFileName)> SaveAdditionalAttachmentAsync(
        int courseId,
        string category,
        int entityId,
        Stream content,
        string contentType,
        string originalFileName,
        CancellationToken cancellationToken = default);

    Task TryDeleteAttachmentAsync(
        string? attachmentUrl,
        CancellationToken cancellationToken = default);

    CourseAttachmentPathDto? TryParsePublicUrl(string? attachmentUrl);

    Task<(Stream Content, string FileName, string ContentType)?> TryOpenAttachmentAsync(
        string attachmentUrl,
        CancellationToken cancellationToken = default);
}
