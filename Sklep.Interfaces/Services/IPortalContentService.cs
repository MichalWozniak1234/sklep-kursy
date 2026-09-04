using Sklep.Models.DTO.PortalContent;
using Sklep.Models.Paging;
using Sklep.Models.Requests.PortalContent;

namespace Sklep.Interfaces.Services;

public interface IPortalContentService
{
    Task<PortalDashboardContentDto> GetDashboardContent(string portalZone);
    Task<PortalUserAnnouncementPagedResultDto> GetUserAnnouncementList(
        string portalZone,
        string userId,
        PortalAnnouncementListQuery query);
    Task<PortalUserAnnouncementDto?> GetUserAnnouncement(string portalZone, string userId, int announcementId);
    Task<bool> MarkUserAnnouncementAsRead(string portalZone, string userId, int announcementId);
    Task<PagedResult<PortalAnnouncementListItemDto>> GetAnnouncementList(PortalAnnouncementListQuery query);
    Task<PortalAnnouncementFormDto?> GetAnnouncementForm(int id);
    Task<PortalAnnouncementFormDto> CreateAnnouncement(CreatePortalAnnouncementRequest request, int? authorWorkerId);
    Task<PortalAnnouncementFormDto?> UpdateAnnouncement(UpdatePortalAnnouncementRequest request);
    Task DeleteAnnouncement(int id);
    Task<IList<PortalNewsArticleListItemDto>> GetNewsArticleList();
    Task<PortalNewsArticleFormDto?> GetNewsArticleForm(int id);
    Task<PagedResult<PortalPublishedNewsArticleDto>> GetPublishedNewsArticleList(
        PortalPublishedNewsListQuery query);
    Task<PortalPublishedNewsArticleDto?> GetPublishedNewsArticle(int id);
    Task<PortalNewsArticleFormDto> CreateNewsArticle(CreatePortalNewsArticleRequest request, int? authorWorkerId);
    Task<PortalNewsArticleFormDto?> UpdateNewsArticle(UpdatePortalNewsArticleRequest request);
    Task DeleteNewsArticle(int id);
}
