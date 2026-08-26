namespace Sklep.Models;

public readonly record struct CourseSemesterWindow(int Id, DateTime StartDate, DateTime EndDate);

public sealed class CourseSemesterStatusSyncClassification
{
    public static CourseSemesterStatusSyncClassification Empty { get; } = new([], []);

    public CourseSemesterStatusSyncClassification(
        IEnumerable<int> completedSemesterIds,
        IEnumerable<int> draftSemesterIds)
    {
        CompletedSemesterIds = completedSemesterIds.ToHashSet();
        DraftSemesterIds = draftSemesterIds.ToHashSet();
    }

    public IReadOnlySet<int> CompletedSemesterIds { get; }
    public IReadOnlySet<int> DraftSemesterIds { get; }
}

public static class CourseSemesterStatusSyncRules
{
    public static CourseSemesterStatusSyncClassification Classify(
        IEnumerable<CourseSemesterWindow> semesters,
        DateTime now)
    {
        var today = now.Date;
        var ordered = semesters
            .OrderBy(item => item.StartDate)
            .ThenBy(item => item.EndDate)
            .ThenBy(item => item.Id)
            .ToList();

        if (ordered.Count == 0)
        {
            return CourseSemesterStatusSyncClassification.Empty;
        }

        var currentIndex = ordered.FindLastIndex(item =>
            item.StartDate.Date <= today && item.EndDate.Date >= today);

        int? nextIndex = currentIndex >= 0
            ? currentIndex + 1 < ordered.Count ? currentIndex + 1 : null
            : IndexOrNull(ordered.FindIndex(item => item.StartDate.Date > today));

        var completedSemesterIds = new List<int>();
        var draftSemesterIds = new List<int>();

        for (var index = 0; index < ordered.Count; index++)
        {
            if (index == currentIndex || index == nextIndex)
            {
                continue;
            }

            var semester = ordered[index];
            if (semester.EndDate.Date < today)
            {
                completedSemesterIds.Add(semester.Id);
                continue;
            }

            if (semester.StartDate.Date > today)
            {
                draftSemesterIds.Add(semester.Id);
            }
        }

        return new CourseSemesterStatusSyncClassification(completedSemesterIds, draftSemesterIds);
    }

    private static int? IndexOrNull(int index) => index >= 0 ? index : null;
}
