using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Infrastructure.Services;

public static class CourseGradeJournalMerge
{
    public sealed class TaskGradeProjection
    {
        public int TaskId { get; init; }
        public string Title { get; init; } = string.Empty;
        public decimal MaxPoints { get; init; }
        public int SortOrder { get; init; }
        public decimal EarnedPoints { get; init; }
        public DateTime? GradedAt { get; init; }
    }

    public static async Task<IList<TaskGradeProjection>> LoadGradedTaskSubmissionsAsync(
        SklepDbContext context,
        int courseId,
        int deliveryId,
        int courseGroupMemberId)
    {
        return await context.CourseTaskSubmissions
            .AsNoTracking()
            .Where(submission =>
                !submission.IsDeleted &&
                submission.CourseGroupMemberId == courseGroupMemberId &&
                submission.EarnedPoints != null &&
                submission.CourseTask != null &&
                !submission.CourseTask.IsDeleted &&
                submission.CourseTask.CourseId == courseId &&
                submission.CourseTask.CourseDeliveryId == deliveryId &&
                submission.CourseTask.MaxPoints != null &&
                submission.CourseTask.MaxPoints > 0)
            .OrderBy(submission => submission.CourseTask!.SortOrder)
            .Select(submission => new TaskGradeProjection
            {
                TaskId = submission.CourseTask!.Id,
                Title = submission.CourseTask.Title,
                MaxPoints = submission.CourseTask.MaxPoints!.Value,
                SortOrder = submission.CourseTask.SortOrder,
                EarnedPoints = submission.EarnedPoints!.Value,
                GradedAt = submission.GradedAt
            })
            .ToListAsync();
    }

    public static async Task<Dictionary<int, IList<TaskGradeProjection>>> LoadGradedTaskSubmissionsByMemberAsync(
        SklepDbContext context,
        int courseId,
        int deliveryId,
        IReadOnlyCollection<int> memberIds)
    {
        if (memberIds.Count == 0)
        {
            return new Dictionary<int, IList<TaskGradeProjection>>();
        }

        var rows = await context.CourseTaskSubmissions
            .AsNoTracking()
            .Where(submission =>
                !submission.IsDeleted &&
                memberIds.Contains(submission.CourseGroupMemberId) &&
                submission.EarnedPoints != null &&
                submission.CourseTask != null &&
                !submission.CourseTask.IsDeleted &&
                submission.CourseTask.CourseId == courseId &&
                submission.CourseTask.CourseDeliveryId == deliveryId &&
                submission.CourseTask.MaxPoints != null &&
                submission.CourseTask.MaxPoints > 0)
            .Select(submission => new
            {
                submission.CourseGroupMemberId,
                TaskId = submission.CourseTask!.Id,
                Title = submission.CourseTask.Title,
                MaxPoints = submission.CourseTask.MaxPoints!.Value,
                SortOrder = submission.CourseTask.SortOrder,
                EarnedPoints = submission.EarnedPoints!.Value,
                GradedAt = submission.GradedAt
            })
            .ToListAsync();

        return rows
            .GroupBy(row => row.CourseGroupMemberId)
            .ToDictionary(
                group => group.Key,
                group => (IList<TaskGradeProjection>)group
                    .OrderBy(row => row.SortOrder)
                    .Select(row => new TaskGradeProjection
                    {
                        TaskId = row.TaskId,
                        Title = row.Title,
                        MaxPoints = row.MaxPoints,
                        SortOrder = row.SortOrder,
                        EarnedPoints = row.EarnedPoints,
                        GradedAt = row.GradedAt
                    })
                    .ToList());
    }

    public static void MergeTaskGradesIntoStudentComponents(
        IList<MyEnrollmentGradeComponentDto> components,
        IReadOnlyDictionary<int, int?> componentTaskIds,
        IEnumerable<TaskGradeProjection> taskGrades)
    {
        var taskIdByComponentId = componentTaskIds
            .Where(pair => pair.Value.HasValue)
            .ToDictionary(pair => pair.Key, pair => pair.Value!.Value);

        var coveredTaskIds = new HashSet<int>();

        foreach (var component in components)
        {
            if (!taskIdByComponentId.TryGetValue(component.Id, out var taskId))
            {
                continue;
            }

            coveredTaskIds.Add(taskId);
            var taskGrade = taskGrades.FirstOrDefault(task => task.TaskId == taskId);
            if (taskGrade is null)
            {
                continue;
            }

            component.MyEarnedPoints ??= taskGrade.EarnedPoints;
            component.IsFromTask = true;
        }

        foreach (var taskGrade in taskGrades)
        {
            if (coveredTaskIds.Contains(taskGrade.TaskId))
            {
                continue;
            }

            components.Add(new MyEnrollmentGradeComponentDto
            {
                Id = -taskGrade.TaskId,
                Title = taskGrade.Title,
                MaxPoints = taskGrade.MaxPoints,
                ComponentType = 0,
                MyEarnedPoints = taskGrade.EarnedPoints,
                IsFromTask = true
            });
        }
    }
}
