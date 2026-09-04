using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Paging;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Infrastructure.Repositories;

public class PortalLecturerTestRepository : BaseRepository, IPortalLecturerTestRepository
{
    private static readonly CourseStatus[] ExcludedCourseStatuses =
    [
        CourseStatus.Draft,
        CourseStatus.Cancelled,
        CourseStatus.Archived
    ];

    public PortalLecturerTestRepository(SklepDbContext context) : base(context) { }

    public async Task<PagedResult<LecturerCourseTestListItemDto>> GetAllTestsForLecturerUserAsync(
        string userId,
        int page = 1,
        int pageSize = 20)
    {
        var resolvedPage = Math.Max(1, page);
        var resolvedPageSize = Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, 100);
        var courseIds = await GetAccessibleCourseIdsAsync(userId);
        if (courseIds.Count == 0)
        {
            return PagedResult<LecturerCourseTestListItemDto>.Create([], resolvedPage, resolvedPageSize, 0);
        }

        var query = BuildTestListQuery().Where(test => courseIds.Contains(test.CourseId));
        var totalCount = await query.CountAsync();
        var items = await query
            .Skip((resolvedPage - 1) * resolvedPageSize)
            .Take(resolvedPageSize)
            .ToListAsync();

        return PagedResult<LecturerCourseTestListItemDto>.Create(
            items,
            resolvedPage,
            resolvedPageSize,
            totalCount);
    }

    public async Task<int> CountAllTestsForLecturerUserAsync(string userId)
    {
        var courseIds = await GetAccessibleCourseIdsAsync(userId);
        if (courseIds.Count == 0)
        {
            return 0;
        }

        return await Context.CourseTests
            .AsNoTracking()
            .Where(test => !test.IsDeleted && courseIds.Contains(test.CourseId))
            .CountAsync();
    }

    public async Task<IList<LecturerCourseTestListItemDto>> GetTestsForCourseAsync(string userId, int courseId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return Array.Empty<LecturerCourseTestListItemDto>();
        }

        return await BuildTestListQuery()
            .Where(test => test.CourseId == courseId)
            .ToListAsync();
    }

    public async Task<LecturerCourseTestDetailDto?> GetTestDetailAsync(string userId, int courseId, int testId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        return await BuildTestDetailQuery(courseId)
            .Where(test => test.Id == testId)
            .FirstOrDefaultAsync();
    }

    public async Task<LecturerCourseTestDetailDto?> CreateTestAsync(
        string userId,
        int courseId,
        CreateLecturerCourseTestRequest request)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        if (request.CourseDeliveryId is int deliveryId &&
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return null;
        }

        ValidateTestRequest(request.Title);

        var sortOrder = request.SortOrder;
        if (sortOrder <= 0)
        {
            sortOrder = await Context.CourseTests
                .Where(test => !test.IsDeleted && test.CourseId == courseId)
                .Select(test => (int?)test.SortOrder)
                .MaxAsync() ?? 0;
            sortOrder += 1;
        }

        var test = new CourseTest
        {
            CourseId = courseId,
            CourseDeliveryId = request.CourseDeliveryId,
            Title = request.Title.Trim(),
            Content = request.Content.Trim(),
            DueDate = request.DueDate,
            SortOrder = sortOrder
        };

        Context.CourseTests.Add(test);
        await Context.SaveChangesAsync();

        return await GetTestDetailAsync(userId, courseId, test.Id);
    }

    public async Task<LecturerCourseTestDetailDto?> UpdateTestAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseTestRequest request)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        if (request.CourseDeliveryId is int deliveryId &&
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return null;
        }

        ValidateTestRequest(request.Title);

        var test = await Context.CourseTests
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == request.Id &&
                item.CourseId == courseId);

        if (test is null)
        {
            return null;
        }

        test.Title = request.Title.Trim();
        test.Content = request.Content.Trim();
        test.DueDate = request.DueDate;
        test.CourseDeliveryId = request.CourseDeliveryId;
        if (request.SortOrder > 0)
        {
            test.SortOrder = request.SortOrder;
        }

        await Context.SaveChangesAsync();
        return await GetTestDetailAsync(userId, courseId, test.Id);
    }

    public async Task<bool> DeleteTestAsync(string userId, int courseId, int testId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return false;
        }

        var test = await Context.CourseTests
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == testId &&
                item.CourseId == courseId);

        if (test is null)
        {
            return false;
        }

        test.IsDeleted = true;
        test.DeleteDatetimeAt = DateTime.UtcNow;
        await Context.SaveChangesAsync();
        return true;
    }

    public async Task<LecturerCourseTestDetailDto?> UpdateTestAttachmentAsync(
        string userId,
        int courseId,
        int testId,
        string attachmentUrl,
        string attachmentFileName)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var test = await Context.CourseTests
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == testId &&
                item.CourseId == courseId);

        if (test is null)
        {
            return null;
        }

        test.AttachmentUrl = attachmentUrl;
        test.AttachmentFileName = attachmentFileName;
        await Context.SaveChangesAsync();

        return await GetTestDetailAsync(userId, courseId, testId);
    }

    public async Task<LecturerCourseTestDetailDto?> RemoveTestAttachmentAsync(
        string userId,
        int courseId,
        int testId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        var test = await Context.CourseTests
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == testId &&
                item.CourseId == courseId);

        if (test is null)
        {
            return null;
        }

        test.AttachmentUrl = string.Empty;
        test.AttachmentFileName = string.Empty;
        await Context.SaveChangesAsync();

        return await GetTestDetailAsync(userId, courseId, testId);
    }

    private IQueryable<LecturerCourseTestListItemDto> BuildTestListQuery() =>
        Context.CourseTests
            .AsNoTracking()
            .Where(test => !test.IsDeleted)
            .OrderBy(test => test.Course != null && test.Course.Subject != null ? test.Course.Subject.Title : string.Empty)
            .ThenBy(test => test.DueDate ?? DateTime.MaxValue)
            .ThenBy(test => test.Title)
            .Select(test => new LecturerCourseTestListItemDto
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

    private IQueryable<LecturerCourseTestDetailDto> BuildTestDetailQuery(int courseId) =>
        Context.CourseTests
            .AsNoTracking()
            .Where(test => !test.IsDeleted && test.CourseId == courseId)
            .Select(test => new LecturerCourseTestDetailDto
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

    private async Task<HashSet<int>> GetAccessibleCourseIdsAsync(string userId)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null)
        {
            return [];
        }

        var courseIds = await Context.Courses
            .AsNoTracking()
            .Where(course =>
                !course.IsDeleted &&
                !ExcludedCourseStatuses.Contains(course.Status) &&
                (course.MainLecturerId == lecturerId ||
                 course.Deliveries.Any(delivery =>
                     !delivery.IsDeleted &&
                     delivery.Lecturers.Any(lecturer =>
                         !lecturer.IsDeleted &&
                         lecturer.LecturerId == lecturerId))))
            .Select(course => course.Id)
            .ToListAsync();

        return courseIds.ToHashSet();
    }

    private static void ValidateTestRequest(string title)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new InvalidOperationException("Tytuł testu jest wymagany.");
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
        var accessibleCourseIds = await GetAccessibleCourseIdsAsync(userId);
        return accessibleCourseIds.Contains(courseId);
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
