using Sklep.Models.DTO.PortalContent;
using Sklep.Models.Paging;
using Sklep.Models.Requests.PortalContent;

namespace Sklep.Interfaces.Repositories;

public interface IPortalContentRepository
{
    Task<PortalDashboardContentDto> GetDashboardContentAsync(string portalZone);
    Task<PortalUserAnnouncementPagedResultDto> GetUserAnnouncementListAsync(
        string portalZone,
        string userId,
        PortalAnnouncementListQuery query);
    Task<PortalUserAnnouncementDto?> GetUserAnnouncementAsync(
        string portalZone,
        string userId,
        int announcementId);
    Task<bool> MarkUserAnnouncementAsReadAsync(string portalZone, string userId, int announcementId);
    Task<PagedResult<PortalAnnouncementListItemDto>> GetAnnouncementListAsync(PortalAnnouncementListQuery query);
    Task<PortalAnnouncementFormDto?> GetAnnouncementFormAsync(int id);
    Task<PortalAnnouncementFormDto> CreateAnnouncementAsync(CreatePortalAnnouncementRequest request, int? authorWorkerId);
    Task<PortalAnnouncementFormDto?> UpdateAnnouncementAsync(UpdatePortalAnnouncementRequest request);
    Task DeleteAnnouncementAsync(int id);
    Task<IList<PortalNewsArticleListItemDto>> GetNewsArticleListAsync();
    Task<PortalNewsArticleFormDto?> GetNewsArticleFormAsync(int id);
    Task<PagedResult<PortalPublishedNewsArticleDto>> GetPublishedNewsArticleListAsync(
        PortalPublishedNewsListQuery query);
    Task<PortalPublishedNewsArticleDto?> GetPublishedNewsArticleAsync(int id);
    Task<PortalNewsArticleFormDto> CreateNewsArticleAsync(CreatePortalNewsArticleRequest request, int? authorWorkerId);
    Task<PortalNewsArticleFormDto?> UpdateNewsArticleAsync(UpdatePortalNewsArticleRequest request);
    Task DeleteNewsArticleAsync(int id);
}
