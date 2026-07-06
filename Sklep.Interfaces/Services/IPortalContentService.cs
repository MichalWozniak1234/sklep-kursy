using Sklep.Models.DTO.PortalContent;
using Sklep.Models.Requests.PortalContent;

namespace Sklep.Interfaces.Services;

public interface IPortalContentService
{
    Task<PortalDashboardContentDto> GetDashboardContent(string portalZone);
    Task<IList<PortalAnnouncementListItemDto>> GetAnnouncementList();
    Task<PortalAnnouncementFormDto?> GetAnnouncementForm(int id);
    Task<PortalAnnouncementFormDto> CreateAnnouncement(CreatePortalAnnouncementRequest request, int? authorWorkerId);
    Task<PortalAnnouncementFormDto?> UpdateAnnouncement(UpdatePortalAnnouncementRequest request);
    Task DeleteAnnouncement(int id);
    Task<IList<PortalNewsArticleListItemDto>> GetNewsArticleList();
    Task<PortalNewsArticleFormDto?> GetNewsArticleForm(int id);
    Task<PortalNewsArticleFormDto> CreateNewsArticle(CreatePortalNewsArticleRequest request, int? authorWorkerId);
    Task<PortalNewsArticleFormDto?> UpdateNewsArticle(UpdatePortalNewsArticleRequest request);
    Task DeleteNewsArticle(int id);
}
