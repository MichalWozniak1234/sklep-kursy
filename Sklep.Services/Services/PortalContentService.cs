using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.PortalContent;
using Sklep.Models.Paging;
using Sklep.Models.Requests.PortalContent;

namespace Sklep.Services.Services;

public class PortalContentService : IPortalContentService
{
    private readonly IPortalContentRepository _portalContentRepository;

    public PortalContentService(IPortalContentRepository portalContentRepository)
    {
        _portalContentRepository = portalContentRepository;
    }

    public Task<PortalDashboardContentDto> GetDashboardContent(string portalZone)
    {
        return _portalContentRepository.GetDashboardContentAsync(portalZone);
    }

    public Task<PortalUserAnnouncementPagedResultDto> GetUserAnnouncementList(
        string portalZone,
        string userId,
        PortalAnnouncementListQuery query)
    {
        return _portalContentRepository.GetUserAnnouncementListAsync(portalZone, userId, query);
    }

    public Task<PortalUserAnnouncementDto?> GetUserAnnouncement(
        string portalZone,
        string userId,
        int announcementId)
    {
        return _portalContentRepository.GetUserAnnouncementAsync(portalZone, userId, announcementId);
    }

    public Task<bool> MarkUserAnnouncementAsRead(string portalZone, string userId, int announcementId)
    {
        return _portalContentRepository.MarkUserAnnouncementAsReadAsync(
            portalZone,
            userId,
            announcementId);
    }

    public Task<PagedResult<PortalAnnouncementListItemDto>> GetAnnouncementList(PortalAnnouncementListQuery query)
    {
        return _portalContentRepository.GetAnnouncementListAsync(query);
    }

    public Task<PortalAnnouncementFormDto?> GetAnnouncementForm(int id)
    {
        return _portalContentRepository.GetAnnouncementFormAsync(id);
    }

    public Task<PortalAnnouncementFormDto> CreateAnnouncement(
        CreatePortalAnnouncementRequest request,
        int? authorWorkerId)
    {
        ValidateAnnouncement(request.Title, request.Body);
        return _portalContentRepository.CreateAnnouncementAsync(request, authorWorkerId);
    }

    public Task<PortalAnnouncementFormDto?> UpdateAnnouncement(UpdatePortalAnnouncementRequest request)
    {
        ValidateAnnouncement(request.Title, request.Body);
        return _portalContentRepository.UpdateAnnouncementAsync(request);
    }

    public Task DeleteAnnouncement(int id)
    {
        return _portalContentRepository.DeleteAnnouncementAsync(id);
    }

    public Task<IList<PortalNewsArticleListItemDto>> GetNewsArticleList()
    {
        return _portalContentRepository.GetNewsArticleListAsync();
    }

    public Task<PortalNewsArticleFormDto?> GetNewsArticleForm(int id)
    {
        return _portalContentRepository.GetNewsArticleFormAsync(id);
    }

    public Task<PagedResult<PortalPublishedNewsArticleDto>> GetPublishedNewsArticleList(
        PortalPublishedNewsListQuery query)
    {
        return _portalContentRepository.GetPublishedNewsArticleListAsync(query);
    }

    public Task<PortalPublishedNewsArticleDto?> GetPublishedNewsArticle(int id)
    {
        return _portalContentRepository.GetPublishedNewsArticleAsync(id);
    }

    public Task<PortalNewsArticleFormDto> CreateNewsArticle(
        CreatePortalNewsArticleRequest request,
        int? authorWorkerId)
    {
        ValidateNewsArticle(request.Title, request.Summary, request.Body);
        return _portalContentRepository.CreateNewsArticleAsync(request, authorWorkerId);
    }

    public Task<PortalNewsArticleFormDto?> UpdateNewsArticle(UpdatePortalNewsArticleRequest request)
    {
        ValidateNewsArticle(request.Title, request.Summary, request.Body);
        return _portalContentRepository.UpdateNewsArticleAsync(request);
    }

    public Task DeleteNewsArticle(int id)
    {
        return _portalContentRepository.DeleteNewsArticleAsync(id);
    }

    private static void ValidateAnnouncement(string? title, string? body)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new ArgumentException("Uzupelnij tytul komunikatu.", nameof(title));
        }

        if (string.IsNullOrWhiteSpace(body))
        {
            throw new ArgumentException("Uzupelnij tresc komunikatu.", nameof(body));
        }
    }

    private static void ValidateNewsArticle(string? title, string? summary, string? body)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new ArgumentException("Uzupelnij tytul aktualnosci.", nameof(title));
        }

        if (string.IsNullOrWhiteSpace(summary))
        {
            throw new ArgumentException("Uzupelnij podsumowanie aktualnosci.", nameof(summary));
        }

        if (string.IsNullOrWhiteSpace(body))
        {
            throw new ArgumentException("Uzupelnij tresc aktualnosci.", nameof(body));
        }
    }
}
