using Sklep.Models.DTO.Notifications;

namespace Sklep.Interfaces.Services;

public interface IPortalNotificationService
{
    Task<IList<PortalNotificationDto>> GetForUserAsync(string userId, int take = 20);
    Task<int> GetUnreadCountAsync(string userId);
    Task<bool> MarkAsReadAsync(string userId, int notificationId);
    Task MarkAllAsReadAsync(string userId);
    Task NotifyCourseTaskCreatedAsync(int courseId, int taskId);
    Task NotifyCourseTestCreatedAsync(int courseId, int testId);
    Task NotifyCourseGradesSavedAsync(int courseId, int deliveryId, IEnumerable<int> courseGroupMemberIds);
    Task NotifyCourseFinalGradesSavedAsync(int courseId, IEnumerable<int> courseGroupMemberIds);
    Task NotifyTaskSubmittedAsync(int courseId, int taskId, string studentUserId);
    Task NotifyTaskSubmissionGradedAsync(int courseId, int taskId, int submissionId);
    Task NotifyPaidOrderAsync(int orderId);
}
