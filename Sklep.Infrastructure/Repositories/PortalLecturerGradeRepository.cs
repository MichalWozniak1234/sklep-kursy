using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Requests.LecturerCourses;
using Sklep.Models.Helpers;

namespace Sklep.Infrastructure.Repositories;

public class PortalLecturerGradeRepository : BaseRepository, IPortalLecturerGradeRepository
{
    private static readonly CourseStatus[] ExcludedCourseStatuses =
    [
        CourseStatus.Draft,
        CourseStatus.Cancelled,
        CourseStatus.Archived
    ];

    public PortalLecturerGradeRepository(SklepDbContext context) : base(context) { }

    public Task<bool> LecturerHasAccessToCourseAsync(string userId, int courseId) =>
        HasLecturerAccessToCourseAsync(userId, courseId);

    public async Task<IList<LecturerCourseGradeComponentDto>> GetComponentsAsync(
        string userId,
        int courseId,
        int deliveryId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return Array.Empty<LecturerCourseGradeComponentDto>();
        }

        return await Context.CourseGradeComponents
            .AsNoTracking()
            .Where(component =>
                !component.IsDeleted &&
                component.CourseId == courseId &&
                component.CourseDeliveryId == deliveryId)
            .OrderBy(component => component.SortOrder)
            .Select(component => new LecturerCourseGradeComponentDto
            {
                Id = component.Id,
                CourseDeliveryId = component.CourseDeliveryId,
                Title = component.Title,
                MaxPoints = component.MaxPoints,
                SortOrder = component.SortOrder,
                ComponentType = (int)component.ComponentType
            })
            .ToListAsync();
    }

    public async Task<LecturerCourseGradeComponentDto?> CreateComponentAsync(
        string userId,
        int courseId,
        CreateLecturerCourseGradeComponentRequest request)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, request.CourseDeliveryId))
        {
            return null;
        }

        ValidateComponentRequest(request.Title, request.MaxPoints, request.ComponentType);

        var sortOrder = request.SortOrder;
        if (sortOrder <= 0)
        {
            sortOrder = await Context.CourseGradeComponents
                .Where(component =>
                    !component.IsDeleted &&
                    component.CourseId == courseId &&
                    component.CourseDeliveryId == request.CourseDeliveryId)
                .Select(component => (int?)component.SortOrder)
                .MaxAsync() ?? 0;
            sortOrder += 1;
        }

        var component = new CourseGradeComponent
        {
            CourseId = courseId,
            CourseDeliveryId = request.CourseDeliveryId,
            Title = request.Title.Trim(),
            MaxPoints = request.MaxPoints,
            SortOrder = sortOrder,
            ComponentType = (GradeComponentType)request.ComponentType,
            CreatedByUserId = userId
        };

        Context.CourseGradeComponents.Add(component);
        await Context.SaveChangesAsync();

        return MapComponent(component);
    }

    public async Task<LecturerCourseGradeComponentDto?> UpdateComponentAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseGradeComponentRequest request)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return null;
        }

        ValidateComponentRequest(request.Title, request.MaxPoints, request.ComponentType);

        var component = await Context.CourseGradeComponents
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == request.Id &&
                item.CourseId == courseId);

        if (component is null)
        {
            return null;
        }

        if (request.MaxPoints < await GetMaxEarnedForComponentAsync(component.Id))
        {
            throw new InvalidOperationException(
                "Nie można zmniejszyć maksymalnej liczby punktów poniżej już przyznanych wyników.");
        }

        component.Title = request.Title.Trim();
        component.MaxPoints = request.MaxPoints;
        component.SortOrder = request.SortOrder;
        component.ComponentType = (GradeComponentType)request.ComponentType;
        component.EditedByUserId = userId;
        component.EditDatetimeAt = DateTime.UtcNow;

        await Context.SaveChangesAsync();

        return MapComponent(component);
    }

    public async Task<bool> DeleteComponentAsync(string userId, int courseId, int componentId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId))
        {
            return false;
        }

        var component = await Context.CourseGradeComponents
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.Id == componentId &&
                item.CourseId == courseId);

        if (component is null)
        {
            return false;
        }

        var now = DateTime.UtcNow;
        component.IsDeleted = true;
        component.DeleteDatetimeAt = now;
        component.DeletedByUserId = userId;

        var entries = await Context.CourseGradeEntries
            .Where(entry =>
                !entry.IsDeleted &&
                entry.CourseGradeComponentId == componentId)
            .ToListAsync();

        foreach (var entry in entries)
        {
            entry.IsDeleted = true;
            entry.DeleteDatetimeAt = now;
            entry.DeletedByUserId = userId;
        }

        await Context.SaveChangesAsync();
        return true;
    }

    public async Task<LecturerCourseGradeSheetDto?> GetGradeSheetAsync(
        string userId,
        int courseId,
        int deliveryId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return null;
        }

        return await BuildGradeSheetAsync(courseId, deliveryId);
    }

    public async Task<LecturerCourseGradeSheetDto?> SaveGradesAsync(
        string userId,
        int courseId,
        int deliveryId,
        SaveLecturerCourseGradeRequest request)
    {
        var lecturerId = await GetLecturerIdByUserIdAsync(userId);
        if (lecturerId is null || !await HasLecturerAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return null;
        }

        var components = await Context.CourseGradeComponents
            .Where(component =>
                !component.IsDeleted &&
                component.CourseId == courseId &&
                component.CourseDeliveryId == deliveryId)
            .ToListAsync();

        if (components.Count == 0)
        {
            throw new InvalidOperationException("Brak komponentów ocen do zapisu.");
        }

        var componentById = components.ToDictionary(component => component.Id);
        var validMemberIds = await GetActiveMemberIdsForCourseAsync(courseId);
        var now = DateTime.UtcNow;

        foreach (var row in request.Rows.Where(row => validMemberIds.Contains(row.CourseGroupMemberId)))
        {
            foreach (var entryRequest in row.Entries
                         .Where(entry => componentById.ContainsKey(entry.CourseGradeComponentId))
                         .GroupBy(entry => entry.CourseGradeComponentId)
                         .Select(group => group.Last()))
            {
                var component = componentById[entryRequest.CourseGradeComponentId];

                if (entryRequest.EarnedPoints is null)
                {
                    var existingToDelete = await Context.CourseGradeEntries
                        .FirstOrDefaultAsync(entry =>
                            !entry.IsDeleted &&
                            entry.CourseGradeComponentId == component.Id &&
                            entry.CourseGroupMemberId == row.CourseGroupMemberId);

                    if (existingToDelete is not null)
                    {
                        existingToDelete.IsDeleted = true;
                        existingToDelete.DeleteDatetimeAt = now;
                        existingToDelete.DeletedByUserId = userId;
                    }

                    continue;
                }

                if (entryRequest.EarnedPoints < 0 || entryRequest.EarnedPoints > component.MaxPoints)
                {
                    throw new InvalidOperationException(
                        $"Punkty dla „{component.Title}” muszą być w zakresie 0–{component.MaxPoints}.");
                }

                var existing = await Context.CourseGradeEntries
                    .FirstOrDefaultAsync(entry =>
                        !entry.IsDeleted &&
                        entry.CourseGradeComponentId == component.Id &&
                        entry.CourseGroupMemberId == row.CourseGroupMemberId);

                if (existing is null)
                {
                    Context.CourseGradeEntries.Add(new CourseGradeEntry
                    {
                        CourseGradeComponentId = component.Id,
                        CourseGroupMemberId = row.CourseGroupMemberId,
                        EarnedPoints = entryRequest.EarnedPoints.Value,
                        RecordedByLecturerId = lecturerId.Value,
                        RecordedAt = now,
                        CreatedByUserId = userId
                    });
                    continue;
                }

                existing.EarnedPoints = entryRequest.EarnedPoints.Value;
                existing.RecordedByLecturerId = lecturerId.Value;
                existing.RecordedAt = now;
                existing.EditedByUserId = userId;
                existing.EditDatetimeAt = now;
            }
        }

        await Context.SaveChangesAsync();
        return await BuildGradeSheetAsync(courseId, deliveryId);
    }

    public async Task<LecturerCourseGradeStatsDto> GetGradeStatsAsync(
        string userId,
        int courseId,
        int deliveryId)
    {
        if (!await HasLecturerAccessToCourseAsync(userId, courseId) ||
            !await DeliveryBelongsToCourseAsync(courseId, deliveryId))
        {
            return new LecturerCourseGradeStatsDto();
        }

        var componentsCount = await Context.CourseGradeComponents
            .AsNoTracking()
            .CountAsync(component =>
                !component.IsDeleted &&
                component.CourseId == courseId &&
                component.CourseDeliveryId == deliveryId);

        return new LecturerCourseGradeStatsDto
        {
            ComponentsCount = componentsCount
        };
    }

    private async Task<LecturerCourseGradeSheetDto?> BuildGradeSheetAsync(int courseId, int deliveryId)
    {
        var deliveryInfo = await Context.CourseDeliveries
            .AsNoTracking()
            .Where(delivery =>
                !delivery.IsDeleted &&
                delivery.Id == deliveryId &&
                delivery.CourseId == courseId)
            .Select(delivery => new
            {
                delivery.Id,
                FormName = delivery.CourseDeliveryForm != null
                    ? delivery.CourseDeliveryForm.Name
                    : string.Empty,
                SubjectEcts = delivery.Course != null && delivery.Course.Subject != null
                    ? delivery.Course.Subject.Ects
                    : null
            })
            .FirstOrDefaultAsync();

        if (deliveryInfo is null)
        {
            return null;
        }

        var components = await Context.CourseGradeComponents
            .AsNoTracking()
            .Where(component =>
                !component.IsDeleted &&
                component.CourseId == courseId &&
                component.CourseDeliveryId == deliveryId)
            .OrderBy(component => component.SortOrder)
            .Select(component => new LecturerCourseGradeComponentDto
            {
                Id = component.Id,
                CourseDeliveryId = component.CourseDeliveryId,
                Title = component.Title,
                MaxPoints = component.MaxPoints,
                SortOrder = component.SortOrder,
                ComponentType = (int)component.ComponentType
            })
            .ToListAsync();
        var componentIds = components.Select(component => component.Id).ToList();
        var members = await LoadActiveMembersAsync(courseId);

        var entries = componentIds.Count == 0
            ? new List<CourseGradeEntry>()
            : await Context.CourseGradeEntries
                .AsNoTracking()
                .Where(entry =>
                    !entry.IsDeleted &&
                    componentIds.Contains(entry.CourseGradeComponentId))
                .ToListAsync();

        var entriesByMemberAndComponent = entries
            .GroupBy(entry => entry.CourseGroupMemberId)
            .ToDictionary(
                group => group.Key,
                group => group.ToDictionary(entry => entry.CourseGradeComponentId));

        var rows = members
            .Select(member =>
            {
                entriesByMemberAndComponent.TryGetValue(member.Id, out var memberEntries);

                var cells = components
                    .Select(component =>
                    {
                        decimal? earned = null;
                        if (memberEntries?.TryGetValue(component.Id, out var entry) == true)
                        {
                            earned = entry.EarnedPoints;
                        }

                        return new LecturerCourseGradeEntryCellDto
                        {
                            CourseGradeComponentId = component.Id,
                            EarnedPoints = earned,
                            MaxPoints = component.MaxPoints
                        };
                    })
                    .ToList();

                var scorePairs = cells
                    .Where(cell => cell.EarnedPoints.HasValue)
                    .Select(cell => (cell.EarnedPoints!.Value, cell.MaxPoints));

                var (totalEarned, totalMax, percentage, finalGrade) =
                    FinalGradeCalculator.CalculateSummary(scorePairs);

                return new LecturerCourseGradeSheetRowDto
                {
                    CourseGroupMemberId = member.Id,
                    StudentFullName = member.StudentFullName,
                    InstitutionalEmail = member.InstitutionalEmail,
                    CourseGroupName = member.CourseGroupName,
                    Entries = cells,
                    Summary = new LecturerCourseGradeRowSummaryDto
                    {
                        TotalEarned = totalEarned,
                        TotalMax = totalMax,
                        Percentage = percentage,
                        FinalGrade = finalGrade
                    }
                };
            })
            .ToList();

        return new LecturerCourseGradeSheetDto
        {
            CourseId = courseId,
            CourseDeliveryId = deliveryInfo.Id,
            FormName = deliveryInfo.FormName,
            SubjectEcts = deliveryInfo.SubjectEcts,
            Components = components,
            Rows = rows
        };
    }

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

    private async Task<decimal> GetMaxEarnedForComponentAsync(int componentId)
    {
        var maxEarned = await Context.CourseGradeEntries
            .AsNoTracking()
            .Where(entry => !entry.IsDeleted && entry.CourseGradeComponentId == componentId)
            .Select(entry => (decimal?)entry.EarnedPoints)
            .MaxAsync();

        return maxEarned ?? 0;
    }

    private static void ValidateComponentRequest(string title, decimal maxPoints, int componentType)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            throw new InvalidOperationException("Tytuł komponentu oceny jest wymagany.");
        }

        if (maxPoints <= 0)
        {
            throw new InvalidOperationException("Maksymalna liczba punktów musi być większa od zera.");
        }

        if (!Enum.IsDefined(typeof(GradeComponentType), componentType))
        {
            throw new InvalidOperationException("Nieprawidłowy typ komponentu oceny.");
        }
    }

    private static LecturerCourseGradeComponentDto MapComponent(CourseGradeComponent component) =>
        new()
        {
            Id = component.Id,
            CourseDeliveryId = component.CourseDeliveryId,
            Title = component.Title,
            MaxPoints = component.MaxPoints,
            SortOrder = component.SortOrder,
            ComponentType = (int)component.ComponentType
        };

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

    private async Task<HashSet<int>> GetActiveMemberIdsForCourseAsync(int courseId)
    {
        var memberIds = await Context.CourseGroupMembers
            .AsNoTracking()
            .Where(member =>
                !member.IsDeleted &&
                member.IsActive &&
                member.CourseGroup != null &&
                !member.CourseGroup.IsDeleted &&
                member.CourseGroup.IsActive &&
                member.CourseGroup.CourseId == courseId)
            .Select(member => member.Id)
            .ToListAsync();

        return memberIds.ToHashSet();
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

    private sealed class MemberProjection
    {
        public int Id { get; set; }
        public string StudentFullName { get; set; } = string.Empty;
        public string InstitutionalEmail { get; set; } = string.Empty;
        public string CourseGroupName { get; set; } = string.Empty;
    }
}
