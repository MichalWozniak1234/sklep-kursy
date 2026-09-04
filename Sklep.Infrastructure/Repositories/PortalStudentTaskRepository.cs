using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.CourseTasks;
using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Infrastructure.Repositories;

public class PortalStudentTaskRepository : BaseRepository, IPortalStudentTaskRepository
{
    public PortalStudentTaskRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<MyEnrollmentCourseTaskListItemDto>> GetTasksForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return Array.Empty<MyEnrollmentCourseTaskListItemDto>();
        }

        var tasks = await BuildTaskListQuery()
            .Where(task => task.CourseId == courseId && task.CourseDeliveryId == deliveryId)
            .ToListAsync();
        await EnrichTaskListWithSubmissionStatusAsync(studentUserId, tasks);
        return tasks;
    }

    public async Task<MyEnrollmentCourseTaskDetailDto?> GetTaskDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int taskId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return null;
        }

        var detail = await BuildTaskDetailQuery()
            .Where(task => task.CourseId == courseId && task.Id == taskId)
            .FirstOrDefaultAsync();

        if (detail is null)
        {
            return null;
        }

        await EnrichTaskDetailWithSubmissionAsync(studentUserId, courseId, detail);
        return detail;
    }

    public async Task<IList<MyEnrollmentCourseTaskListItemDto>> GetAllTasksForStudentUserAsync(
        string studentUserId)
    {
        var result = await GetGlobalTasksForStudentUserAsync(studentUserId);
        return result.Items;
    }

    public async Task<MyEnrollmentCourseTaskListResultDto> GetGlobalTasksForStudentUserAsync(
        string studentUserId,
        IReadOnlySet<int>? courseIds = null,
        int? academicSemesterId = null,
        string? tab = null,
        int? limit = null,
        int page = 1,
        int pageSize = 20)
    {
        var empty = new MyEnrollmentCourseTaskListResultDto
        {
            Page = Math.Max(1, page),
            PageSize = Math.Clamp(pageSize, 1, 100)
        };
        var accessibleCourseIds = await GetAccessibleCourseIdsAsync(studentUserId);
        if (accessibleCourseIds.Count == 0)
        {
            return empty;
        }

        HashSet<int> filteredCourseIds = accessibleCourseIds;
        if (courseIds is { Count: > 0 })
        {
            filteredCourseIds = accessibleCourseIds.Intersect(courseIds).ToHashSet();
            if (filteredCourseIds.Count == 0)
            {
                return empty;
            }
        }

        if (academicSemesterId is > 0)
        {
            var semesterCourseIds = await Context.Courses
                .AsNoTracking()
                .Where(course =>
                    !course.IsDeleted &&
                    course.SemesterId == academicSemesterId.Value &&
                    filteredCourseIds.Contains(course.Id))
                .Select(course => course.Id)
                .ToListAsync();
            filteredCourseIds = semesterCourseIds.ToHashSet();
            if (filteredCourseIds.Count == 0)
            {
                return empty;
            }
        }

        var memberIdsByCourseId = await GetCourseGroupMemberIdsByCourseAsync(studentUserId);
        var memberIds = memberIdsByCourseId.Values.ToList();
        var normalizedTab = tab?.Trim().ToLowerInvariant() ?? string.Empty;
        var now = DateTime.UtcNow;

        var tasksQuery = Context.CourseTasks
            .AsNoTracking()
            .Where(task => !task.IsDeleted && filteredCourseIds.Contains(task.CourseId));

        if (normalizedTab == "pending")
        {
            if (memberIds.Count > 0)
            {
                tasksQuery = tasksQuery.Where(task =>
                    !Context.CourseTaskSubmissions.Any(submission =>
                        !submission.IsDeleted &&
                        submission.CourseTaskId == task.Id &&
                        memberIds.Contains(submission.CourseGroupMemberId) &&
                        submission.GradedAt != null));
            }
        }
        else if (normalizedTab == "recent")
        {
            if (memberIds.Count == 0)
            {
                return empty;
            }

            tasksQuery = tasksQuery.Where(task =>
                Context.CourseTaskSubmissions.Any(submission =>
                    !submission.IsDeleted &&
                    submission.CourseTaskId == task.Id &&
                    memberIds.Contains(submission.CourseGroupMemberId) &&
                    submission.GradedAt != null));
        }
        else if (normalizedTab == "incomplete")
        {
            tasksQuery = tasksQuery.Where(task =>
                task.DueDate != null &&
                task.DueDate < now);

            if (memberIds.Count > 0)
            {
                tasksQuery = tasksQuery.Where(task =>
                    !Context.CourseTaskSubmissions.Any(submission =>
                        !submission.IsDeleted &&
                        submission.CourseTaskId == task.Id &&
                        memberIds.Contains(submission.CourseGroupMemberId)));
            }
        }

        var totalCount = await tasksQuery.CountAsync();
        if (totalCount == 0)
        {
            return empty;
        }

        IQueryable<MyEnrollmentCourseTaskListItemDto> projected;
        if (normalizedTab == "recent")
        {
            projected = tasksQuery
                .Select(task => new
                {
                    Task = task,
                    GradedAt = Context.CourseTaskSubmissions
                        .Where(submission =>
                            !submission.IsDeleted &&
                            submission.CourseTaskId == task.Id &&
                            memberIds.Contains(submission.CourseGroupMemberId) &&
                            submission.GradedAt != null)
                        .Max(submission => submission.GradedAt)
                })
                .OrderByDescending(row => row.GradedAt)
                .ThenBy(row => row.Task.Course != null && row.Task.Course.Subject != null
                    ? row.Task.Course.Subject.Title
                    : string.Empty)
                .ThenBy(row => row.Task.Title)
                .Select(row => new MyEnrollmentCourseTaskListItemDto
                {
                    Id = row.Task.Id,
                    CourseId = row.Task.CourseId,
                    CourseTitle = row.Task.Course != null && row.Task.Course.Subject != null
                        ? row.Task.Course.Subject.Title
                        : string.Empty,
                    CourseCode = row.Task.Course != null ? row.Task.Course.Code : string.Empty,
                    CourseDeliveryId = row.Task.CourseDeliveryId,
                    FormName = row.Task.CourseDelivery != null &&
                               row.Task.CourseDelivery.CourseDeliveryForm != null
                        ? row.Task.CourseDelivery.CourseDeliveryForm.Name
                        : string.Empty,
                    Title = row.Task.Title,
                    DueDate = row.Task.DueDate,
                    HasAttachment = !string.IsNullOrWhiteSpace(row.Task.AttachmentUrl),
                    MaxPoints = row.Task.MaxPoints,
                    SubmissionStatus = (int)MyEnrollmentCourseTaskSubmissionStatus.NotSubmitted
                });
        }
        else
        {
            projected = tasksQuery
                .OrderBy(task => task.DueDate ?? DateTime.MaxValue)
                .ThenBy(task =>
                    task.Course != null && task.Course.Subject != null
                        ? task.Course.Subject.Title
                        : string.Empty)
                .ThenBy(task => task.Title)
                .Select(task => new MyEnrollmentCourseTaskListItemDto
                {
                    Id = task.Id,
                    CourseId = task.CourseId,
                    CourseTitle = task.Course != null && task.Course.Subject != null
                        ? task.Course.Subject.Title
                        : string.Empty,
                    CourseCode = task.Course != null ? task.Course.Code : string.Empty,
                    CourseDeliveryId = task.CourseDeliveryId,
                    FormName = task.CourseDelivery != null &&
                               task.CourseDelivery.CourseDeliveryForm != null
                        ? task.CourseDelivery.CourseDeliveryForm.Name
                        : string.Empty,
                    Title = task.Title,
                    DueDate = task.DueDate,
                    HasAttachment = !string.IsNullOrWhiteSpace(task.AttachmentUrl),
                    MaxPoints = task.MaxPoints,
                    SubmissionStatus = (int)MyEnrollmentCourseTaskSubmissionStatus.NotSubmitted
                });
        }

        // limit (dashboard/recent) wygrywa nad pageSize; inaczej standardowa paginacja.
        var resolvedPage = Math.Max(1, page);
        var resolvedPageSize = limit is > 0
            ? Math.Clamp(limit.Value, 1, 100)
            : normalizedTab == "recent"
                ? 10
                : Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, 100);
        if (limit is > 0)
        {
            resolvedPage = 1;
        }

        var tasks = await projected
            .Skip((resolvedPage - 1) * resolvedPageSize)
            .Take(resolvedPageSize)
            .ToListAsync();
        await EnrichTaskListWithSubmissionStatusAsync(studentUserId, tasks, memberIdsByCourseId);

        return new MyEnrollmentCourseTaskListResultDto
        {
            Items = tasks,
            TotalCount = totalCount,
            Page = resolvedPage,
            PageSize = resolvedPageSize
        };
    }

    public async Task<MyEnrollmentCourseTaskDetailDto?> SubmitTaskAsync(
        string studentUserId,
        int courseId,
        int taskId,
        SubmitStudentCourseTaskRequest request)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return null;
        }

        var courseGroupMemberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
        if (courseGroupMemberId is null)
        {
            throw new InvalidOperationException("Nie jesteś przypisany do grupy kursu — nie możesz wysłać zadania.");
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

        var textContent = request.TextContent.Trim();
        var submission = await Context.CourseTaskSubmissions
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.CourseTaskId == taskId &&
                item.CourseGroupMemberId == courseGroupMemberId.Value);

        if (submission?.GradedAt is not null)
        {
            throw new InvalidOperationException("Zadanie zostało już ocenione — nie można zmienić rozwiązania.");
        }

        var submittedAt = DateTime.UtcNow;
        var isLate = task.DueDate.HasValue && submittedAt > task.DueDate.Value;

        if (submission is null)
        {
            if (string.IsNullOrWhiteSpace(textContent))
            {
                throw new InvalidOperationException("Treść rozwiązania jest wymagana przy pierwszym wysłaniu.");
            }

            submission = new CourseTaskSubmission
            {
                CourseTaskId = taskId,
                CourseGroupMemberId = courseGroupMemberId.Value,
                TextContent = textContent,
                SubmittedAt = submittedAt,
                IsLate = isLate
            };
            Context.CourseTaskSubmissions.Add(submission);
        }
        else
        {
            var hasAttachments = await Context.CourseTaskSubmissionAttachments
                .AnyAsync(attachment =>
                    !attachment.IsDeleted &&
                    attachment.CourseTaskSubmissionId == submission.Id);

            if (string.IsNullOrWhiteSpace(textContent) && !hasAttachments)
            {
                throw new InvalidOperationException("Rozwiązanie musi zawierać treść lub załącznik.");
            }

            submission.TextContent = textContent;
            submission.SubmittedAt = submittedAt;
            submission.IsLate = isLate;
        }

        await Context.SaveChangesAsync();
        return await GetTaskDetailForStudentUserAsync(studentUserId, courseId, taskId);
    }

    public async Task<MyEnrollmentCourseTaskDetailDto?> AddSubmissionAttachmentAsync(
        string studentUserId,
        int courseId,
        int taskId,
        string attachmentUrl,
        string attachmentFileName)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return null;
        }

        var courseGroupMemberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
        if (courseGroupMemberId is null)
        {
            throw new InvalidOperationException("Nie jesteś przypisany do grupy kursu — nie możesz wysłać zadania.");
        }

        var task = await Context.CourseTasks
            .AsNoTracking()
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == taskId &&
                item.CourseId == courseId);

        if (task is null)
        {
            return null;
        }

        var submission = await Context.CourseTaskSubmissions
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.CourseTaskId == taskId &&
                item.CourseGroupMemberId == courseGroupMemberId.Value);

        if (submission?.GradedAt is not null)
        {
            throw new InvalidOperationException("Zadanie zostało już ocenione — nie można dodać plików.");
        }

        var submittedAt = DateTime.UtcNow;
        var isLate = task.DueDate.HasValue && submittedAt > task.DueDate.Value;

        if (submission is null)
        {
            submission = new CourseTaskSubmission
            {
                CourseTaskId = taskId,
                CourseGroupMemberId = courseGroupMemberId.Value,
                SubmittedAt = submittedAt,
                IsLate = isLate
            };
            Context.CourseTaskSubmissions.Add(submission);
        }
        else
        {
            submission.SubmittedAt = submittedAt;
            submission.IsLate = isLate;
        }

        Context.CourseTaskSubmissionAttachments.Add(new CourseTaskSubmissionAttachment
        {
            CourseTaskSubmission = submission,
            AttachmentUrl = attachmentUrl,
            AttachmentFileName = attachmentFileName,
            UploadedAt = submittedAt
        });

        await Context.SaveChangesAsync();
        return await GetTaskDetailForStudentUserAsync(studentUserId, courseId, taskId);
    }

    public async Task<int?> GetOrCreateSubmissionIdAsync(string studentUserId, int courseId, int taskId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return null;
        }

        var courseGroupMemberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
        if (courseGroupMemberId is null)
        {
            throw new InvalidOperationException("Nie jesteś przypisany do grupy kursu — nie możesz wysłać zadania.");
        }

        var taskExists = await Context.CourseTasks
            .AsNoTracking()
            .AnyAsync(item => !item.IsDeleted && item.Id == taskId && item.CourseId == courseId);

        if (!taskExists)
        {
            return null;
        }

        var submission = await Context.CourseTaskSubmissions
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.CourseTaskId == taskId &&
                item.CourseGroupMemberId == courseGroupMemberId.Value);

        if (submission?.GradedAt is not null)
        {
            throw new InvalidOperationException("Zadanie zostało już ocenione — nie można zmienić rozwiązania.");
        }

        if (submission is not null)
        {
            return submission.Id;
        }

        submission = new CourseTaskSubmission
        {
            CourseTaskId = taskId,
            CourseGroupMemberId = courseGroupMemberId.Value,
            SubmittedAt = DateTime.UtcNow
        };
        Context.CourseTaskSubmissions.Add(submission);
        await Context.SaveChangesAsync();
        return submission.Id;
    }

    private async Task EnrichTaskListWithSubmissionStatusAsync(
        string studentUserId,
        IList<MyEnrollmentCourseTaskListItemDto> tasks,
        Dictionary<int, int>? memberIdsByCourseId = null)
    {
        if (tasks.Count == 0)
        {
            return;
        }

        memberIdsByCourseId ??= await GetCourseGroupMemberIdsByCourseAsync(studentUserId);
        var taskIds = tasks.Select(task => task.Id).ToList();
        var memberIds = memberIdsByCourseId.Values.ToHashSet();

        var submissions = await Context.CourseTaskSubmissions
            .AsNoTracking()
            .Where(submission =>
                !submission.IsDeleted &&
                taskIds.Contains(submission.CourseTaskId) &&
                memberIds.Contains(submission.CourseGroupMemberId))
            .Select(submission => new
            {
                submission.CourseTaskId,
                submission.CourseGroupMemberId,
                submission.SubmittedAt,
                submission.GradedAt,
                submission.IsPassed,
                submission.EarnedPoints
            })
            .ToListAsync();

        foreach (var task in tasks)
        {
            if (!memberIdsByCourseId.TryGetValue(task.CourseId, out var memberId))
            {
                task.SubmissionStatus = (int)MyEnrollmentCourseTaskSubmissionStatus.NotSubmitted;
                continue;
            }

            var submission = submissions.FirstOrDefault(item =>
                item.CourseTaskId == task.Id &&
                item.CourseGroupMemberId == memberId);

            if (submission is null)
            {
                task.SubmissionStatus = (int)MyEnrollmentCourseTaskSubmissionStatus.NotSubmitted;
                continue;
            }

            task.SubmissionStatus = submission.GradedAt.HasValue
                ? (int)MyEnrollmentCourseTaskSubmissionStatus.Graded
                : (int)MyEnrollmentCourseTaskSubmissionStatus.Submitted;
            task.IsPassed = submission.IsPassed;
            task.EarnedPoints = submission.EarnedPoints;
            task.SubmittedAt = submission.SubmittedAt;
            task.GradedAt = submission.GradedAt;
        }
    }

    private async Task EnrichTaskDetailWithSubmissionAsync(
        string studentUserId,
        int courseId,
        MyEnrollmentCourseTaskDetailDto detail)
    {
        var courseGroupMemberId = await GetCourseGroupMemberIdAsync(studentUserId, courseId);
        if (courseGroupMemberId is null)
        {
            detail.SubmissionStatus = (int)MyEnrollmentCourseTaskSubmissionStatus.NotSubmitted;
            return;
        }

        var submission = await Context.CourseTaskSubmissions
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.CourseTaskId == detail.Id &&
                item.CourseGroupMemberId == courseGroupMemberId.Value)
            .Select(item => new MyEnrollmentCourseTaskSubmissionDto
            {
                Id = item.Id,
                TextContent = item.TextContent,
                SubmittedAt = item.SubmittedAt,
                IsLate = item.IsLate,
                EarnedPoints = item.EarnedPoints,
                Feedback = item.Feedback,
                IsPassed = item.IsPassed,
                GradedAt = item.GradedAt
            })
            .FirstOrDefaultAsync();

        if (submission is null)
        {
            detail.SubmissionStatus = (int)MyEnrollmentCourseTaskSubmissionStatus.NotSubmitted;
            return;
        }

        submission.Attachments = await LoadSubmissionAttachmentsAsync(submission.Id);

        detail.MySubmission = submission;
        detail.SubmissionStatus = submission.GradedAt.HasValue
            ? (int)MyEnrollmentCourseTaskSubmissionStatus.Graded
            : (int)MyEnrollmentCourseTaskSubmissionStatus.Submitted;
    }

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

    private async Task<Dictionary<int, int>> GetCourseGroupMemberIdsByCourseAsync(string studentUserId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return [];
        }

        // Nie joinować Enrollment — na Perf (miliony CourseGroupMembers) JOIN robi full scan (~3s+).
        var members = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .Select(member => new
            {
                CourseId = member.CourseGroup!.CourseId,
                member.Id,
                member.EnrollmentId
            })
            .ToListAsync();

        return members
            .GroupBy(member => member.CourseId)
            .ToDictionary(
                group => group.Key,
                group => group
                    .OrderByDescending(member => member.EnrollmentId != null)
                    .First()
                    .Id);
    }

    private async Task<int?> GetCourseGroupMemberIdAsync(string studentUserId, int courseId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return null;
        }

        // Pojedynczy kurs — nie ładuj wszystkich membershipów studenta.
        return await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .OrderByDescending(member => member.EnrollmentId != null)
            .Select(member => (int?)member.Id)
            .FirstOrDefaultAsync();
    }

    private IQueryable<MyEnrollmentCourseTaskListItemDto> BuildTaskListQuery() =>
        Context.CourseTasks
            .AsNoTracking()
            .Where(task => !task.IsDeleted)
            .OrderBy(task => task.DueDate ?? DateTime.MaxValue)
            .ThenBy(task => task.Course != null && task.Course.Subject != null ? task.Course.Subject.Title : string.Empty)
            .ThenBy(task => task.Title)
            .Select(task => new MyEnrollmentCourseTaskListItemDto
            {
                Id = task.Id,
                CourseId = task.CourseId,
                CourseTitle = task.Course != null && task.Course.Subject != null
                    ? task.Course.Subject.Title
                    : string.Empty,
                CourseCode = task.Course != null ? task.Course.Code : string.Empty,
                CourseDeliveryId = task.CourseDeliveryId,
                FormName = task.CourseDelivery != null &&
                           task.CourseDelivery.CourseDeliveryForm != null
                    ? task.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                Title = task.Title,
                DueDate = task.DueDate,
                HasAttachment = !string.IsNullOrWhiteSpace(task.AttachmentUrl),
                MaxPoints = task.MaxPoints,
                SubmissionStatus = (int)MyEnrollmentCourseTaskSubmissionStatus.NotSubmitted
            });

    private IQueryable<MyEnrollmentCourseTaskDetailDto> BuildTaskDetailQuery() =>
        Context.CourseTasks
            .AsNoTracking()
            .Where(task => !task.IsDeleted)
            .Select(task => new MyEnrollmentCourseTaskDetailDto
            {
                Id = task.Id,
                CourseId = task.CourseId,
                CourseTitle = task.Course != null && task.Course.Subject != null
                    ? task.Course.Subject.Title
                    : string.Empty,
                CourseCode = task.Course != null ? task.Course.Code : string.Empty,
                CourseDeliveryId = task.CourseDeliveryId,
                FormName = task.CourseDelivery != null &&
                           task.CourseDelivery.CourseDeliveryForm != null
                    ? task.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                Title = task.Title,
                Content = task.Content,
                DueDate = task.DueDate,
                AttachmentFileName = task.AttachmentFileName,
                AttachmentUrl = task.AttachmentUrl,
                MaxPoints = task.MaxPoints,
                SubmissionStatus = (int)MyEnrollmentCourseTaskSubmissionStatus.NotSubmitted
            });

    private async Task<HashSet<int>> GetAccessibleCourseIdsAsync(string studentUserId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return [];
        }

        var enrollmentCourseIds = await Context.Enrollments
            .AsNoTracking()
            .Where(enrollment =>
                !enrollment.IsDeleted &&
                studentContext.OwnerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed))
            .Select(enrollment => enrollment.CourseId)
            .ToListAsync();

        var groupCourseIds = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)))
            .Select(member => member.CourseGroup!.CourseId)
            .ToListAsync();

        return enrollmentCourseIds.Concat(groupCourseIds).ToHashSet();
    }

    public async Task<int> CountAllTestsForStudentUserAsync(string studentUserId)
    {
        var courseIds = await GetAccessibleCourseIdsAsync(studentUserId);
        if (courseIds.Count == 0)
        {
            return 0;
        }

        return await Context.CourseTests
            .AsNoTracking()
            .Where(test => !test.IsDeleted && courseIds.Contains(test.CourseId))
            .CountAsync();
    }

    private async Task<bool> DeliveryBelongsToCourseAsync(int courseId, int deliveryId) =>
        await Context.CourseDeliveries
            .AsNoTracking()
            .AnyAsync(delivery =>
                !delivery.IsDeleted &&
                delivery.Id == deliveryId &&
                delivery.CourseId == courseId);

    private async Task<bool> StudentHasAccessToCourseAsync(string studentUserId, int courseId)
    {
        var studentContext = await GetStudentPortalContextAsync(studentUserId);
        if (studentContext is null)
        {
            return false;
        }

        var hasEnrollment = await Context.Enrollments
            .AsNoTracking()
            .AnyAsync(enrollment =>
                !enrollment.IsDeleted &&
                enrollment.CourseId == courseId &&
                studentContext.OwnerUserIds.Contains(enrollment.UserId) &&
                (enrollment.Status == EnrollmentStatus.Active ||
                 enrollment.Status == EnrollmentStatus.Completed));

        if (hasEnrollment)
        {
            return true;
        }

        return await Context.CourseGroupMembers
            .AsNoTracking()
            .AnyAsync(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId &&
                (member.StudentProfileId == studentContext.StudentProfileId ||
                 studentContext.OwnerUserIds.Contains(member.UserId)));
    }

    private async Task<StudentPortalContext?> GetStudentPortalContextAsync(string studentUserId)
    {
        var studentProfile = await Context.StudentProfiles
            .AsNoTracking()
            .Where(profile =>
                !profile.IsDeleted &&
                (profile.UserId == studentUserId || profile.PortalCustomerUserId == studentUserId))
            .Select(profile => new
            {
                profile.Id,
                profile.UserId,
                profile.PortalCustomerUserId
            })
            .FirstOrDefaultAsync();

        if (studentProfile is null)
        {
            return null;
        }

        return new StudentPortalContext
        {
            StudentProfileId = studentProfile.Id,
            OwnerUserIds = new[] { studentProfile.UserId, studentProfile.PortalCustomerUserId }
                .Where(userId => !string.IsNullOrWhiteSpace(userId))
                .Distinct()
                .ToArray()
        };
    }

    private sealed class StudentPortalContext
    {
        public int StudentProfileId { get; set; }
        public string[] OwnerUserIds { get; set; } = [];
    }

    public async Task<PagedResult<MyEnrollmentCourseTestListItemDto>> GetAllTestsForStudentUserAsync(
        string studentUserId,
        int page = 1,
        int pageSize = 20)
    {
        var resolvedPage = Math.Max(1, page);
        var resolvedPageSize = Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, 100);
        var courseIds = await GetAccessibleCourseIdsAsync(studentUserId);
        if (courseIds.Count == 0)
        {
            return PagedResult<MyEnrollmentCourseTestListItemDto>.Create([], resolvedPage, resolvedPageSize, 0);
        }

        var query = BuildTestListQuery().Where(test => courseIds.Contains(test.CourseId));
        var totalCount = await query.CountAsync();
        var items = await query
            .Skip((resolvedPage - 1) * resolvedPageSize)
            .Take(resolvedPageSize)
            .ToListAsync();

        return PagedResult<MyEnrollmentCourseTestListItemDto>.Create(
            items,
            resolvedPage,
            resolvedPageSize,
            totalCount);
    }

    public async Task<IList<MyEnrollmentCourseTestListItemDto>> GetTestsForStudentUserAsync(
        string studentUserId,
        int courseId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return Array.Empty<MyEnrollmentCourseTestListItemDto>();
        }

        return await BuildTestListQuery()
            .Where(test => test.CourseId == courseId)
            .ToListAsync();
    }

    public async Task<MyEnrollmentCourseTestDetailDto?> GetTestDetailForStudentUserAsync(
        string studentUserId,
        int courseId,
        int testId)
    {
        if (!await StudentHasAccessToCourseAsync(studentUserId, courseId))
        {
            return null;
        }

        return await BuildTestDetailQuery()
            .Where(test => test.CourseId == courseId && test.Id == testId)
            .FirstOrDefaultAsync();
    }

    private IQueryable<MyEnrollmentCourseTestListItemDto> BuildTestListQuery() =>
        Context.CourseTests
            .AsNoTracking()
            .Where(test => !test.IsDeleted)
            .OrderBy(test => test.DueDate ?? DateTime.MaxValue)
            .ThenBy(test => test.Title)
            .Select(test => new MyEnrollmentCourseTestListItemDto
            {
                Id = test.Id,
                CourseId = test.CourseId,
                CourseTitle = test.Course != null && test.Course.Subject != null
                    ? test.Course.Subject.Title
                    : string.Empty,
                CourseCode = test.Course != null ? test.Course.Code : string.Empty,
                CourseDeliveryId = test.CourseDeliveryId,
                FormName = test.CourseDelivery != null &&
                           test.CourseDelivery.CourseDeliveryForm != null
                    ? test.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                Title = test.Title,
                DueDate = test.DueDate,
                SortOrder = test.SortOrder,
                HasAttachment = !string.IsNullOrWhiteSpace(test.AttachmentUrl)
            });

    private IQueryable<MyEnrollmentCourseTestDetailDto> BuildTestDetailQuery() =>
        Context.CourseTests
            .AsNoTracking()
            .Where(test => !test.IsDeleted)
            .Select(test => new MyEnrollmentCourseTestDetailDto
            {
                Id = test.Id,
                CourseId = test.CourseId,
                CourseTitle = test.Course != null && test.Course.Subject != null
                    ? test.Course.Subject.Title
                    : string.Empty,
                CourseCode = test.Course != null ? test.Course.Code : string.Empty,
                CourseDeliveryId = test.CourseDeliveryId,
                FormName = test.CourseDelivery != null &&
                           test.CourseDelivery.CourseDeliveryForm != null
                    ? test.CourseDelivery.CourseDeliveryForm.Name
                    : string.Empty,
                Title = test.Title,
                Content = test.Content,
                DueDate = test.DueDate,
                SortOrder = test.SortOrder,
                AttachmentFileName = test.AttachmentFileName,
                AttachmentUrl = test.AttachmentUrl
            });
}
