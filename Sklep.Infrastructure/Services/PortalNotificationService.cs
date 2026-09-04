using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Notifications;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Notifications;

namespace Sklep.Infrastructure.Services;

public class PortalNotificationService : IPortalNotificationService
{
    private readonly SklepDbContext _context;
    private readonly IPortalNotificationRepository _portalNotificationRepository;

    public PortalNotificationService(
        SklepDbContext context,
        IPortalNotificationRepository portalNotificationRepository)
    {
        _context = context;
        _portalNotificationRepository = portalNotificationRepository;
    }

    public Task<PagedResult<PortalNotificationDto>> GetForUserAsync(
        string userId,
        int page = 1,
        int pageSize = 20) =>
        _portalNotificationRepository.GetForUserAsync(userId, page, pageSize);

    public Task<int> GetUnreadCountAsync(string userId) =>
        _portalNotificationRepository.GetUnreadCountAsync(userId);

    public Task<bool> MarkAsReadAsync(string userId, int notificationId) =>
        _portalNotificationRepository.MarkAsReadAsync(userId, notificationId);

    public Task MarkAllAsReadAsync(string userId) =>
        _portalNotificationRepository.MarkAllAsReadAsync(userId);

    public async Task NotifyCourseTaskCreatedAsync(int courseId, int taskId)
    {
        var task = await _context.CourseTasks
            .AsNoTracking()
            .Where(item => item.Id == taskId && item.CourseId == courseId)
            .Select(item => new
            {
                item.Id,
                item.Title,
                item.CourseDeliveryId,
                CourseTitle = item.Course != null && item.Course.Subject != null
                    ? item.Course.Subject.Title
                    : item.Course != null ? item.Course.Code : string.Empty
            })
            .FirstOrDefaultAsync();

        if (task is null)
        {
            return;
        }

        var recipients = await GetActiveCourseMemberUsersAsync(courseId);
        await _portalNotificationRepository.CreateManyAsync(recipients.Select(userId =>
            new CreatePortalNotificationRequest
            {
                RecipientUserId = userId,
                Title = "Nowe zadanie",
                Body = $"{task.CourseTitle}: {task.Title}",
                Type = "task",
                LinkUrl = $"#my-courses/{courseId}/tasks/{task.Id}{BuildDeliveryQuery(task.CourseDeliveryId)}",
                SourceType = "CourseTask",
                SourceId = task.Id,
                CourseId = courseId,
                CourseTaskId = task.Id
            }));
    }

    public async Task NotifyCourseTestCreatedAsync(int courseId, int testId)
    {
        var test = await _context.CourseTests
            .AsNoTracking()
            .Where(item => item.Id == testId && item.CourseId == courseId)
            .Select(item => new
            {
                item.Id,
                item.Title,
                item.CourseDeliveryId,
                CourseTitle = item.Course != null && item.Course.Subject != null
                    ? item.Course.Subject.Title
                    : item.Course != null ? item.Course.Code : string.Empty
            })
            .FirstOrDefaultAsync();

        if (test is null)
        {
            return;
        }

        var recipients = await GetActiveCourseMemberUsersAsync(courseId);
        await _portalNotificationRepository.CreateManyAsync(recipients.Select(userId =>
            new CreatePortalNotificationRequest
            {
                RecipientUserId = userId,
                Title = "Nowy test",
                Body = $"{test.CourseTitle}: {test.Title}",
                Type = "test",
                LinkUrl = $"#my-courses/{courseId}/tests/{test.Id}{BuildDeliveryQuery(test.CourseDeliveryId)}",
                SourceType = "CourseTest",
                SourceId = test.Id,
                CourseId = courseId,
                CourseTestId = test.Id
            }));
    }

    public async Task NotifyCourseGradesSavedAsync(
        int courseId,
        int deliveryId,
        IEnumerable<int> courseGroupMemberIds)
    {
        var memberIds = courseGroupMemberIds.Distinct().ToList();
        if (memberIds.Count == 0)
        {
            return;
        }

        var courseTitle = await GetCourseTitleAsync(courseId);
        var recipients = await GetMemberUsersAsync(memberIds);
        await _portalNotificationRepository.CreateManyAsync(recipients.Select(item =>
            new CreatePortalNotificationRequest
            {
                RecipientUserId = item.UserId,
                Title = "Dodano ocenę",
                Body = $"Pojawiła się nowa lub zaktualizowana ocena z kursu {courseTitle}.",
                Type = "grade",
                LinkUrl = $"#my-courses/{courseId}/grades?deliveryId={deliveryId}",
                SourceType = "CourseGrade",
                SourceId = item.CourseGroupMemberId,
                CourseId = courseId
            }));
    }

    public async Task NotifyCourseFinalGradesSavedAsync(int courseId, IEnumerable<int> courseGroupMemberIds)
    {
        var memberIds = courseGroupMemberIds.Distinct().ToList();
        if (memberIds.Count == 0)
        {
            return;
        }

        var courseTitle = await GetCourseTitleAsync(courseId);
        var recipients = await GetMemberUsersAsync(memberIds);
        await _portalNotificationRepository.CreateManyAsync(recipients.Select(item =>
            new CreatePortalNotificationRequest
            {
                RecipientUserId = item.UserId,
                Title = "Wystawiono ocenę końcową",
                Body = $"Sprawdź ocenę końcową z kursu {courseTitle}.",
                Type = "final-grade",
                LinkUrl = "#student-grades",
                SourceType = "CourseFinalGrade",
                SourceId = item.CourseGroupMemberId,
                CourseId = courseId
            }));
    }

    public async Task NotifyTaskSubmittedAsync(int courseId, int taskId, string studentUserId)
    {
        var task = await _context.CourseTasks
            .AsNoTracking()
            .Where(item => item.Id == taskId && item.CourseId == courseId)
            .Select(item => new
            {
                item.Id,
                item.Title,
                item.CourseDeliveryId,
                CourseTitle = item.Course != null && item.Course.Subject != null
                    ? item.Course.Subject.Title
                    : item.Course != null ? item.Course.Code : string.Empty
            })
            .FirstOrDefaultAsync();

        if (task is null)
        {
            return;
        }

        var studentName = await _context.Users
            .AsNoTracking()
            .Where(user => user.Id == studentUserId)
            .Select(user => user.StudentProfile != null
                ? $"{user.StudentProfile.FirstName} {user.StudentProfile.LastName}".Trim()
                : user.Email ?? user.UserName ?? "Student")
            .FirstOrDefaultAsync() ?? "Student";

        var recipientUserIds = await GetCourseLecturerUserIdsAsync(courseId);
        await _portalNotificationRepository.CreateManyAsync(recipientUserIds.Select(userId =>
            new CreatePortalNotificationRequest
            {
                RecipientUserId = userId,
                Title = "Nowe rozwiązanie zadania",
                Body = $"{studentName} oddał(a) zadanie „{task.Title}” z kursu {task.CourseTitle}.",
                Type = "task-submission",
                LinkUrl = $"#my-courses/{courseId}/tasks/{task.Id}/submissions{BuildDeliveryQuery(task.CourseDeliveryId)}",
                SourceType = "CourseTaskSubmitted",
                SourceId = task.Id,
                CourseId = courseId,
                CourseTaskId = task.Id
            }));
    }

    public async Task NotifyTaskSubmissionGradedAsync(int courseId, int taskId, int submissionId)
    {
        var submission = await _context.CourseTaskSubmissions
            .AsNoTracking()
            .Where(item => item.Id == submissionId && item.CourseTaskId == taskId)
            .Select(item => new
            {
                item.Id,
                item.CourseGroupMemberId,
                TaskTitle = item.CourseTask != null ? item.CourseTask.Title : string.Empty,
                CourseDeliveryId = item.CourseTask != null ? item.CourseTask.CourseDeliveryId : (int?)null,
                CourseTitle = item.CourseTask != null &&
                              item.CourseTask.Course != null &&
                              item.CourseTask.Course.Subject != null
                    ? item.CourseTask.Course.Subject.Title
                    : string.Empty
            })
            .FirstOrDefaultAsync();

        if (submission is null)
        {
            return;
        }

        var recipient = await GetMemberUsersAsync([submission.CourseGroupMemberId]);
        await _portalNotificationRepository.CreateManyAsync(recipient.Select(item =>
            new CreatePortalNotificationRequest
            {
                RecipientUserId = item.UserId,
                Title = "Zadanie ocenione",
                Body = $"{submission.CourseTitle}: {submission.TaskTitle}",
                Type = "task-grade",
                LinkUrl = $"#my-courses/{courseId}/tasks/{taskId}{BuildDeliveryQuery(submission.CourseDeliveryId)}",
                SourceType = "CourseTaskSubmission",
                SourceId = submission.Id,
                CourseId = courseId,
                CourseTaskId = taskId
            }));
    }

    public async Task NotifyPaidOrderAsync(int orderId)
    {
        var order = await _context.Orders
            .AsNoTracking()
            .Where(item => item.Id == orderId)
            .Select(item => new
            {
                item.Id,
                item.OrderNumber,
                item.UserId,
                Courses = item.OrderItems
                    .Where(orderItem => !orderItem.IsDeleted)
                    .Select(orderItem => orderItem.CourseTitleSnapshot)
                    .ToList()
            })
            .FirstOrDefaultAsync();

        if (order is null || string.IsNullOrWhiteSpace(order.UserId))
        {
            return;
        }

        var courseList = order.Courses.Count == 0
            ? "kupione kursy"
            : string.Join(", ", order.Courses);

        var buyerHasStudentProfile = await _context.StudentProfiles
            .AsNoTracking()
            .AnyAsync(profile => profile.UserId == order.UserId);

        var requests = new List<CreatePortalNotificationRequest>
        {
            new()
            {
                RecipientUserId = order.UserId,
                Title = "Zakup opłacony",
                Body = $"Zamówienie {order.OrderNumber} zostało opłacone: {courseList}.",
                Type = "order",
                LinkUrl = buyerHasStudentProfile ? "#my-courses" : "#home",
                SourceType = "Order",
                SourceId = order.Id,
                OrderId = order.Id
            }
        };

        var studentUserIds = await _context.StudentProfiles
            .AsNoTracking()
            .Where(profile => profile.PortalCustomerUserId == order.UserId)
            .Select(profile => profile.UserId)
            .Where(userId => userId != order.UserId)
            .Distinct()
            .ToListAsync();

        requests.AddRange(studentUserIds.Select(studentUserId => new CreatePortalNotificationRequest
        {
            RecipientUserId = studentUserId,
            Title = "Kurs dostępny na koncie studenckim",
            Body = $"Zaloguj się na konto studenckie, aby korzystać z: {courseList}.",
            Type = "student-account",
            LinkUrl = "#my-courses",
            SourceType = "OrderStudentAccess",
            SourceId = order.Id,
            OrderId = order.Id
        }));

        await _portalNotificationRepository.CreateManyAsync(requests);
    }

    private async Task<string> GetCourseTitleAsync(int courseId)
    {
        return await _context.Courses
            .AsNoTracking()
            .Where(course => course.Id == courseId)
            .Select(course => course.Subject != null ? course.Subject.Title : course.Code)
            .FirstOrDefaultAsync() ?? $"#{courseId}";
    }

    private static string BuildDeliveryQuery(int? deliveryId) =>
        deliveryId.HasValue ? $"?deliveryId={deliveryId.Value}" : string.Empty;

    private async Task<List<string>> GetActiveCourseMemberUsersAsync(int courseId)
    {
        return await _context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                member.IsActive &&
                member.CourseGroup != null &&
                member.CourseGroup.CourseId == courseId)
            .Select(member => member.StudentProfile != null
                ? member.StudentProfile.UserId
                : member.UserId)
            .Where(userId => userId != null && userId != string.Empty)
            .Select(userId => userId!)
            .Distinct()
            .ToListAsync();
    }

    private async Task<List<string>> GetCourseLecturerUserIdsAsync(int courseId)
    {
        var mainLecturerUserIds = await _context.Courses
            .AsNoTracking()
            .Where(course => course.Id == courseId)
            .Select(course => course.MainLecturer != null &&
                              course.MainLecturer.Worker != null
                ? course.MainLecturer.Worker.UserId
                : null)
            .Where(userId => userId != null && userId != string.Empty)
            .Select(userId => userId!)
            .ToListAsync();

        var deliveryLecturerUserIds = await _context.CourseDeliveryLecturers
            .AsNoTracking()
            .Where(item =>
                item.CourseDelivery != null &&
                item.CourseDelivery.CourseId == courseId &&
                item.Lecturer != null &&
                item.Lecturer.Worker != null &&
                item.Lecturer.Worker.UserId != null &&
                item.Lecturer.Worker.UserId != string.Empty)
            .Select(item => item.Lecturer!.Worker!.UserId!)
            .ToListAsync();

        return mainLecturerUserIds
            .Concat(deliveryLecturerUserIds)
            .Distinct()
            .ToList();
    }

    private async Task<List<MemberUserProjection>> GetMemberUsersAsync(IEnumerable<int> courseGroupMemberIds)
    {
        var ids = courseGroupMemberIds.Distinct().ToList();
        return await _context.CourseGroupMembers
            .AsNoTracking()
            .Where(member => ids.Contains(member.Id))
            .Select(member => new MemberUserProjection
            {
                CourseGroupMemberId = member.Id,
                UserId = member.StudentProfile != null
                    ? member.StudentProfile.UserId
                    : member.UserId ?? string.Empty
            })
            .Where(item => item.UserId != string.Empty)
            .ToListAsync();
    }

    private sealed class MemberUserProjection
    {
        public int CourseGroupMemberId { get; set; }
        public string UserId { get; set; } = string.Empty;
    }
}
