namespace Sklep.Interfaces.Services;

public interface ICourseAttachmentAccessService
{
    Task<bool> CanAccessAttachmentAsync(
        string userId,
        string portalZone,
        string attachmentUrl,
        CancellationToken cancellationToken = default);
}
