using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Infrastructure.Services;

public static class CourseGradeJournalSync
{
    public static async Task<CourseGradeComponent?> EnsureComponentForTaskAsync(
        SklepDbContext context,
        CourseTask task,
        string userId)
    {
        if (!task.MaxPoints.HasValue || task.MaxPoints.Value <= 0)
        {
            return null;
        }

        var existing = await context.CourseGradeComponents
            .FirstOrDefaultAsync(component =>
                !component.IsDeleted &&
                component.CourseTaskId == task.Id);

        if (existing is not null)
        {
            existing.Title = task.Title.Trim();
            existing.MaxPoints = task.MaxPoints.Value;
            existing.SortOrder = task.SortOrder;
            existing.ComponentType = GradeComponentType.Assignment;
            existing.EditedByUserId = userId;
            existing.EditDatetimeAt = DateTime.UtcNow;
            return existing;
        }

        var component = new CourseGradeComponent
        {
            CourseId = task.CourseId,
            CourseDeliveryId = task.CourseDeliveryId,
            Title = task.Title.Trim(),
            MaxPoints = task.MaxPoints.Value,
            SortOrder = task.SortOrder,
            ComponentType = GradeComponentType.Assignment,
            CourseTaskId = task.Id,
            CreatedByUserId = userId
        };

        context.CourseGradeComponents.Add(component);
        return component;
    }

    public static async Task SoftDeleteComponentForTaskAsync(SklepDbContext context, int taskId, string userId)
    {
        var component = await context.CourseGradeComponents
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.CourseTaskId == taskId);

        if (component is null)
        {
            return;
        }

        component.IsDeleted = true;
        component.DeleteDatetimeAt = DateTime.UtcNow;
        component.DeletedByUserId = userId;

        var entries = await context.CourseGradeEntries
            .Where(entry =>
                !entry.IsDeleted &&
                entry.CourseGradeComponentId == component.Id)
            .ToListAsync();

        foreach (var entry in entries)
        {
            entry.IsDeleted = true;
            entry.DeleteDatetimeAt = DateTime.UtcNow;
            entry.DeletedByUserId = userId;
        }
    }

    public static async Task SyncEntryFromTaskGradeAsync(
        SklepDbContext context,
        CourseTask task,
        CourseTaskSubmission submission,
        int lecturerId,
        string userId)
    {
        if (!submission.EarnedPoints.HasValue)
        {
            return;
        }

        var component = await EnsureComponentForTaskAsync(context, task, userId);
        if (component is null)
        {
            return;
        }

        var entry = await context.CourseGradeEntries
            .FirstOrDefaultAsync(item =>
                !item.IsDeleted &&
                item.CourseGradeComponentId == component.Id &&
                item.CourseGroupMemberId == submission.CourseGroupMemberId);

        if (entry is null)
        {
            entry = new CourseGradeEntry
            {
                CourseGradeComponentId = component.Id,
                CourseGroupMemberId = submission.CourseGroupMemberId,
                EarnedPoints = submission.EarnedPoints.Value,
                RecordedByLecturerId = lecturerId,
                RecordedAt = DateTime.UtcNow,
                CreatedByUserId = userId
            };
            context.CourseGradeEntries.Add(entry);
            return;
        }

        entry.EarnedPoints = submission.EarnedPoints.Value;
        entry.RecordedByLecturerId = lecturerId;
        entry.RecordedAt = DateTime.UtcNow;
        entry.EditedByUserId = userId;
        entry.EditDatetimeAt = DateTime.UtcNow;
    }
}
