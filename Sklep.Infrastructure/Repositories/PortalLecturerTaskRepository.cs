using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Infrastructure.Services;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.CourseTasks;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Infrastructure.Repositories;

public class PortalLecturerTaskRepository : BaseRepository, IPortalLecturerTaskRepository
{
    private static readonly CourseStatus[] ExcludedCourseStatuses =
    [
        CourseStatus.Draft,
        CourseStatus.Cancelled,
        CourseStatus.Archived
    ];

    public PortalLecturerTaskRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<LecturerCourseTaskListItemDto>> GetTasksAsync(
        string userId,
        int courseId,
        int deliveryId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return Array.Empty<LecturerCourseTaskListItemDto>();
        }

        return await Context.CourseTasks
            .AsNoTracking()
            .Where(task =>
                !task.IsDeleted &&
                task.CourseId == courseId &&
                task.CourseDeliveryId == deliveryId)
            .OrderBy(task => task.SortOrder)
            .ThenBy(task => task.Id)
            .Select(task => new LecturerCourseTaskListItemDto
            {
                Id = task.Id,
                CourseDeliveryId = task.CourseDeliveryId,
                Title = task.Title,
                DueDate = task.DueDate,
                SortOrder = task.SortOrder,
                HasAttachment = !string.IsNullOrWhiteSpace(task.AttachmentUrl),
                SubmittedCount = task.Submissions.Count(submission => !submission.IsDeleted),
                PendingReviewCount = task.Submissions.Count(submission =>
                    !submission.IsDeleted && submission.GradedAt == null)
            })
            .ToListAsync();
    }

    public async Task<LecturerCourseTaskDetailDto?> GetTaskDetailAsync(string userId, int courseId, int taskId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        return await BuildTaskDetailQuery(courseId)
            .Where(task => task.Id == taskId)
            .FirstOrDefaultAsync();
    }

    public async Task<LecturerCourseTaskDetailDto?> CreateTaskAsync(
        string userId,
        int courseId,
        CreateLecturerCourseTaskRequest request)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, request.CourseDeliveryId))
        {
            return null;
        }

        ValidateTaskRequest(request.Title);

        var sortOrder = request.SortOrder;
        if (sortOrder <= 0)
        {
            sortOrder = await Context.CourseTasks
                .Where(task =>
                    !task.IsDeleted &&
                    task.CourseId == courseId &&
                    task.CourseDeliveryId == request.CourseDeliveryId)
                .Select(task => (int?)task.SortOrder)
                .MaxAsync() ?? 0;
            sortOrder += 1;
        }

        var task = new CourseTask
        {
            CourseId = courseId,
            CourseDeliveryId = request.CourseDeliveryId,
            Title = request.Title.Trim(),
            Content = request.Content.Trim(),
            DueDate = request.DueDate,
            SortOrder = sortOrder,
            MaxPoints = request.MaxPoints
        };

        Context.CourseTasks.Add(task);
        await Context.SaveChangesAsync();

        await CourseGradeJournalSync.EnsureComponentForTaskAsync(Context, task, userId);
        await Context.SaveChangesAsync();

        return await GetTaskDetailAsync(userId, courseId, task.Id);
    }

    public async Task<LecturerCourseTaskDetailDto?> UpdateTaskAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseTaskRequest request)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        ValidateTaskRequest(request.Title);

        var task = await Context.CourseTasks
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == request.Id &&
                item.CourseId == courseId);

        if (task is null)
        {
            return null;
        }

        task.Title = request.Title.Trim();
        task.Content = request.Content.Trim();
        task.DueDate = request.DueDate;
        if (request.SortOrder > 0)
        {
            task.SortOrder = request.SortOrder;
        }

        task.MaxPoints = request.MaxPoints;

        await CourseGradeJournalSync.EnsureComponentForTaskAsync(Context, task, userId);
        await Context.SaveChangesAsync();
        return await GetTaskDetailAsync(userId, courseId, task.Id);
    }

    public async Task<bool> DeleteTaskAsync(string userId, int courseId, int taskId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return false;
        }

        var task = await Context.CourseTasks
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == taskId &&
                item.CourseId == courseId);

        if (task is null)
        {
            return false;
        }

        task.IsDeleted = true;
        task.DeleteDatetimeAt = DateTime.UtcNow;
        await CourseGradeJournalSync.SoftDeleteComponentForTaskAsync(Context, taskId, userId);
        await Context.SaveChangesAsync();
        return true;
    }

    public async Task<LecturerCourseTaskDetailDto?> UpdateTaskAttachmentAsync(
        string userId,
        int courseId,
        int taskId,
        string attachmentUrl,
        string attachmentFileName)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var task = await Context.CourseTasks
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == taskId &&
                item.CourseId == courseId);

        if (task is null)
        {
            return null;
        }

        task.AttachmentUrl = attachmentUrl;
        task.AttachmentFileName = attachmentFileName;
        await Context.SaveChangesAsync();

        return await GetTaskDetailAsync(userId, courseId, taskId);
    }

    public async Task<LecturerCourseTaskDetailDto?> RemoveTaskAttachmentAsync(
        string userId,
        int courseId,
        int taskId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var task = await Context.CourseTasks
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == taskId &&
                item.CourseId == courseId);

        if (task is null)
        {
            return null;
        }

        task.AttachmentUrl = string.Empty;
        task.AttachmentFileName = string.Empty;
        await Context.SaveChangesAsync();

        return await GetTaskDetailAsync(userId, courseId, taskId);
    }

    public async Task<LecturerCourseTaskSubmissionsSummaryDto?> GetTaskSubmissionsAsync(
        string userId,
        int courseId,
        int taskId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var task = await Context.CourseTasks
            .AsNoTracking()
            .Where(item => !item.IsDeleted && item.Id == taskId && item.CourseId == courseId)
            .Select(item => new { item.Id, item.Title, item.MaxPoints })
            .FirstOrDefaultAsync();

        if (task is null)
        {
            return null;
        }

        var members = await LoadActiveMembersAsync(courseId);
        var submissions = await Context.CourseTaskSubmissions
            .AsNoTracking()
            .Where(submission =>
                !submission.IsDeleted &&
                submission.CourseTaskId == taskId)
            .Select(submission => new
            {
                submission.Id,
                submission.CourseGroupMemberId,
                submission.SubmittedAt,
                submission.IsLate,
                submission.EarnedPoints,
                submission.IsPassed,
                submission.GradedAt
            })
            .ToListAsync();

        var submissionIds = submissions.Select(submission => submission.Id).ToList();
        var attachmentCounts = submissionIds.Count == 0
            ? new Dictionary<int, int>()
            : await Context.CourseTaskSubmissionAttachments
                .AsNoTracking()
                .Where(attachment =>
                    !attachment.IsDeleted &&
                    submissionIds.Contains(attachment.CourseTaskSubmissionId))
                .GroupBy(attachment => attachment.CourseTaskSubmissionId)
                .Select(group => new { SubmissionId = group.Key, Count = group.Count() })
                .ToDictionaryAsync(item => item.SubmissionId, item => item.Count);

        var submissionByMemberId = submissions.ToDictionary(
            submission => submission.CourseGroupMemberId,
            submission => submission);

        var rows = members
            .Select(member =>
            {
                submissionByMemberId.TryGetValue(member.Id, out var submission);
                return new LecturerCourseTaskSubmissionListItemDto
                {
                    Id = submission?.Id ?? 0,
                    CourseGroupMemberId = member.Id,
                    StudentFullName = member.StudentFullName,
                    InstitutionalEmail = member.InstitutionalEmail,
                    CourseGroupName = member.CourseGroupName,
                    HasSubmitted = submission is not null,
                    SubmittedAt = submission?.SubmittedAt,
                    IsLate = submission?.IsLate ?? false,
                    HasAttachment = submission is not null &&
                                    attachmentCounts.GetValueOrDefault(submission.Id) > 0,
                    EarnedPoints = submission?.EarnedPoints,
                    IsPassed = submission?.IsPassed,
                    GradedAt = submission?.GradedAt
                };
            })
            .ToList();

        return new LecturerCourseTaskSubmissionsSummaryDto
        {
            TaskId = task.Id,
            TaskTitle = task.Title,
            MaxPoints = task.MaxPoints,
            TotalStudents = rows.Count,
            SubmittedCount = rows.Count(row => row.HasSubmitted),
            GradedCount = rows.Count(row => row.GradedAt.HasValue),
            PendingReviewCount = rows.Count(row => row.HasSubmitted && !row.GradedAt.HasValue),
            Submissions = rows
        };
    }

    public async Task<LecturerCourseTaskSubmissionDetailDto?> GetTaskSubmissionDetailAsync(
        string userId,
        int courseId,
        int taskId,
        int submissionId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var detail = await BuildSubmissionDetailQuery(courseId, taskId)
            .Where(submission => submission.Id == submissionId)
            .FirstOrDefaultAsync();

        if (detail is null)
        {
            return null;
        }

        detail.Attachments = await LoadSubmissionAttachmentsAsync(submissionId);
        return detail;
    }

    public async Task<LecturerCourseTaskSubmissionDetailDto?> GradeTaskSubmissionAsync(
        string userId,
        int courseId,
        int taskId,
        int submissionId,
        GradeLecturerCourseTaskSubmissionRequest request)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return null;
        }

        var task = await Context.CourseTasks
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == taskId &&
                item.CourseId == courseId);

        if (task is null)
        {
            return null;
        }

        if (task.MaxPoints.HasValue)
        {
            if (!request.EarnedPoints.HasValue)
            {
                throw new InvalidOperationException("Liczba punktów jest wymagana dla tego zadania.");
            }

            if (request.EarnedPoints.Value < 0 || request.EarnedPoints.Value > task.MaxPoints.Value)
            {
                throw new InvalidOperationException(
                    $"Liczba punktów musi mieścić się w przedziale 0–{task.MaxPoints.Value}.");
            }
        }

        var submission = await Context.CourseTaskSubmissions
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == submissionId &&
                item.CourseTaskId == taskId &&
                item.CourseTask != null &&
                !item.CourseTask.IsDeleted &&
                item.CourseTask.CourseId == courseId);

        if (submission is null)
        {
            return null;
        }

        submission.EarnedPoints = request.EarnedPoints;
        submission.IsPassed = request.IsPassed;
        submission.Feedback = request.Feedback.Trim();
        submission.GradedAt = DateTime.UtcNow;
        submission.GradedByLecturerId = lecturerId;

        if (request.EarnedPoints.HasValue)
        {
            await CourseGradeJournalSync.SyncEntryFromTaskGradeAsync(
                Context,
                task,
                submission,
                lecturerId.Value,
                userId);
        }

        await Context.SaveChangesAsync();
        return await GetTaskSubmissionDetailAsync(userId, courseId, taskId, submissionId);
    }

    private IQueryable<LecturerCourseTaskSubmissionDetailDto> BuildSubmissionDetailQuery(int courseId, int taskId) =>
        Context.CourseTaskSubmissions
            .AsNoTracking()
            .Where(submission =>
                !submission.IsDeleted &&
                submission.CourseTaskId == taskId &&
                submission.CourseTask != null &&
                !submission.CourseTask.IsDeleted &&
                submission.CourseTask.CourseId == courseId)
            .Select(submission => new LecturerCourseTaskSubmissionDetailDto
            {
                Id = submission.Id,
                CourseTaskId = submission.CourseTaskId,
                TaskTitle = submission.CourseTask != null ? submission.CourseTask.Title : string.Empty,
                TaskMaxPoints = submission.CourseTask != null ? submission.CourseTask.MaxPoints : null,
                CourseGroupMemberId = submission.CourseGroupMemberId,
                StudentFullName = submission.CourseGroupMember != null &&
                                  submission.CourseGroupMember.StudentProfile != null
                    ? $"{submission.CourseGroupMember.StudentProfile.FirstName} {submission.CourseGroupMember.StudentProfile.LastName}".Trim()
                    : submission.CourseGroupMember != null &&
                      submission.CourseGroupMember.User != null &&
                      submission.CourseGroupMember.User.StudentProfile != null
                        ? $"{submission.CourseGroupMember.User.StudentProfile.FirstName} {submission.CourseGroupMember.User.StudentProfile.LastName}".Trim()
                        : string.Empty,
                InstitutionalEmail = submission.CourseGroupMember != null &&
                                     submission.CourseGroupMember.StudentProfile != null
                    ? submission.CourseGroupMember.StudentProfile.InstitutionalEmail
                    : submission.CourseGroupMember != null &&
                      submission.CourseGroupMember.User != null &&
                      submission.CourseGroupMember.User.StudentProfile != null
                        ? submission.CourseGroupMember.User.StudentProfile.InstitutionalEmail
                        : string.Empty,
                CourseGroupName = submission.CourseGroupMember != null &&
                                  submission.CourseGroupMember.CourseGroup != null
                    ? submission.CourseGroupMember.CourseGroup.Name
                    : string.Empty,
                TextContent = submission.TextContent,
                SubmittedAt = submission.SubmittedAt,
                IsLate = submission.IsLate,
                EarnedPoints = submission.EarnedPoints,
                Feedback = submission.Feedback,
                IsPassed = submission.IsPassed,
                GradedAt = submission.GradedAt
            });

    private async Task<IList<CourseTaskSubmissionAttachmentDto>> LoadSubmissionAttachmentsAsync(int submissionId) =>
        await Context.CourseTaskSubmissionAttachments
            .AsNoTracking()
            .Where(attachment =>
                !attachment.IsDeleted &&
                attachment.CourseTaskSubmissionId == submissionId)
            .OrderBy(attachment => attachment.UploadedAt)
            .ThenBy(attachment => attachment.Id)
            .Select(attachment => new CourseTaskSubmissionAttachmentDto
            {
                Id = attachment.Id,
                AttachmentFileName = attachment.AttachmentFileName,
                AttachmentUrl = attachment.AttachmentUrl,
                UploadedAt = attachment.UploadedAt
            })
            .ToListAsync();

    private async Task<List<MemberProjection>> LoadActiveMembersAsync(int courseId)
    {
        return await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId)
            .OrderBy(member => member.CourseGroup!.Name)
            .ThenBy(member => member.StudentProfile != null ? member.StudentProfile.LastName : string.Empty)
            .ThenBy(member => member.StudentProfile != null ? member.StudentProfile.FirstName : string.Empty)
            .Select(member => new MemberProjection
            {
                Id = member.Id,
                CourseGroupName = member.CourseGroup != null ? member.CourseGroup.Name : string.Empty,
                StudentFullName = member.StudentProfile != null
                    ? $"{member.StudentProfile.FirstName} {member.StudentProfile.LastName}".Trim()
                    : member.User != null && member.User.StudentProfile != null
                        ? $"{member.User.StudentProfile.FirstName} {member.User.StudentProfile.LastName}".Trim()
                        : string.Empty,
                InstitutionalEmail = member.StudentProfile != null
                    ? member.StudentProfile.InstitutionalEmail
                    : member.User != null && member.User.StudentProfile != null
                        ? member.User.StudentProfile.InstitutionalEmail
                        : string.Empty
            })
            .ToListAsync();
    }

    private IQueryable<LecturerCourseTaskDetailDto> BuildTaskDetailQuery(int courseId) =>
        Context.CourseTasks
            .AsNoTracking()
            .Where(task => !task.IsDeleted && task.CourseId == courseId)
            .Select(task => new LecturerCourseTaskDetailDto
            {
                Id = task.Id,
                CourseId = task.CourseId,
                CourseDeliveryId = task.CourseDeliveryId,
                CourseTitle = task.Course != null && task.Course.Subject != null
                    ? task.Course.Subject.Title
                    : string.Empty,
                CourseCode = task.Course != null ? task.Course.Code : string.Empty,
                FormName = task.CourseDelivery != null &&
                           task.CourseDelivery.CourseDeliveryForm != null
                    ? task.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                Title = task.Title,
                Content = task.Content,
                DueDate = task.DueDate,
                SortOrder = task.SortOrder,
                AttachmentFileName = task.AttachmentFileName,
                AttachmentUrl = task.AttachmentUrl,
                MaxPoints = task.MaxPoints
            });

    private sealed class MemberProjection
    {
        public int Id { get; set; }
        public string CourseGroupName { get; set; } = string.Empty;
        public string StudentFullName { get; set; } = string.Empty;
        public string InstitutionalEmail { get; set; } = string.Empty;
    }

    private static void ValidateTaskRequest(string title)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new InvalidOperationException("Tytuł zadania jest wymagany.");
        }
    }

    private async Task<bool> DeliveryBelongsToCourseAsync(int courseId, int deliveryId) =>
        await Context.CourseDeliveries
            .AsNoTracking()
            .AnyAsync(delivery =>
                !delivery.IsDeleted &&
                delivery.Id == deliveryId &&
                delivery.CourseId == courseId);

    private async Task<bool> HasLecturerAccessToCourseAsync(string userId, int courseId)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return false;
        }

        return await Context.Courses
            .AsNoTracking()
            .AnyAsync(course =>
                !course.IsDeleted &&
                course.Id == courseId &&
                !ExcludedCourseStatuses.Contains(course.Status) &&
                (course.MainLecturerId == lecturerId ||
                 course.Deliveries.Any(delivery =>
                     !delivery.IsDeleted &&
                     delivery.Lecturers.Any(lecturer =>
                         !lecturer.IsDeleted &&
                         lecturer.LecturerId == lecturerId))));
    }

    private async Task<int?> GetLecturerIdByUserIdAsync(string userId) =>
        await Context.Workers
            .AsNoTracking()
            .Where(worker =>
                !worker.IsDeleted &&
                worker.UserId == userId &&
                worker.LecturerProfile != null &&
                !worker.LecturerProfile.IsDeleted)
            .Select(worker => (int?)worker.LecturerProfile!.Id)
            .FirstOrDefaultAsync();
}
