using Sklep.Models.DTO.Notifications;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Notifications;

namespace Sklep.Interfaces.Repositories;

public interface IPortalNotificationRepository
{
    Task<PagedResult<PortalNotificationDto>> GetForUserAsync(string userId, int page = 1, int pageSize = 20);
    Task<int> GetUnreadCountAsync(string userId);
    Task<bool> MarkAsReadAsync(string userId, int notificationId);
    Task MarkAllAsReadAsync(string userId);
    Task CreateAsync(CreatePortalNotificationRequest request);
    Task CreateManyAsync(IEnumerable<CreatePortalNotificationRequest> requests);
}
