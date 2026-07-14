using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Notifications;
using Sklep.Models.Requests.Notifications;

namespace Sklep.Infrastructure.Repositories;

public class PortalNotificationRepository : BaseRepository, IPortalNotificationRepository
{
    public PortalNotificationRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<PortalNotificationDto>> GetForUserAsync(string userId, int take = 20)
    {
        var safeTake = Math.Clamp(take, 1, 100);

        return await Context.PortalNotifications
            .AsNoTracking()
            .Where(item => item.RecipientUserId == userId)
            .OrderByDescending(item => item.CreatedAtUtc)
            .ThenByDescending(item => item.Id)
            .Take(safeTake)
            .Select(item => new PortalNotificationDto
            {
                Id = item.Id,
                Title = item.Title,
                Body = item.Body,
                Type = item.Type,
                LinkUrl = item.LinkUrl,
                SourceType = item.SourceType,
                SourceId = item.SourceId,
                CourseId = item.CourseId,
                CourseTaskId = item.CourseTaskId,
                CourseTestId = item.CourseTestId,
                OrderId = item.OrderId,
                CreatedAtUtc = item.CreatedAtUtc,
                ReadAtUtc = item.ReadAtUtc
            })
            .ToListAsync();
    }

    public async Task<int> GetUnreadCountAsync(string userId)
    {
        return await Context.PortalNotifications
            .AsNoTracking()
            .CountAsync(item => item.RecipientUserId == userId && item.ReadAtUtc == null);
    }

    public async Task<bool> MarkAsReadAsync(string userId, int notificationId)
    {
        var notification = await Context.PortalNotifications
            .FirstOrDefaultAsync(item => item.Id == notificationId && item.RecipientUserId == userId);

        if (notification is null)
        {
            return false;
        }

        notification.ReadAtUtc ??= DateTime.UtcNow;
        await Context.SaveChangesAsync();
        return true;
    }

    public async Task MarkAllAsReadAsync(string userId)
    {
        var now = DateTime.UtcNow;
        var notifications = await Context.PortalNotifications
            .Where(item => item.RecipientUserId == userId && item.ReadAtUtc == null)
            .ToListAsync();

        foreach (var notification in notifications)
        {
            notification.ReadAtUtc = now;
        }

        await Context.SaveChangesAsync();
    }

    public Task CreateAsync(CreatePortalNotificationRequest request)
    {
        return CreateManyAsync([request]);
    }

    public async Task CreateManyAsync(IEnumerable<CreatePortalNotificationRequest> requests)
    {
        var now = DateTime.UtcNow;
        var entities = requests
            .Where(request =>
                !string.IsNullOrWhiteSpace(request.RecipientUserId) &&
                !string.IsNullOrWhiteSpace(request.Title))
            .GroupBy(request => new
            {
                request.RecipientUserId,
                request.SourceType,
                request.SourceId,
                request.Type
            })
            .Select(group => group.Last())
            .Select(request => new PortalNotification
            {
                RecipientUserId = request.RecipientUserId,
                Title = request.Title.Trim(),
                Body = request.Body.Trim(),
                Type = string.IsNullOrWhiteSpace(request.Type) ? "info" : request.Type.Trim(),
                LinkUrl = request.LinkUrl.Trim(),
                SourceType = request.SourceType.Trim(),
                SourceId = request.SourceId,
                CourseId = request.CourseId,
                CourseTaskId = request.CourseTaskId,
                CourseTestId = request.CourseTestId,
                OrderId = request.OrderId,
                CreatedAtUtc = now
            })
            .ToList();

        if (entities.Count == 0)
        {
            return;
        }

        Context.PortalNotifications.AddRange(entities);
        await Context.SaveChangesAsync();
    }
}
