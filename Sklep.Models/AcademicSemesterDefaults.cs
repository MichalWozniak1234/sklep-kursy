using Sklep.Models.DTO.Enrollments;

namespace Sklep.Models;

public static class AcademicSemesterDefaults
{
    public static int? ResolveDefaultId(
        IEnumerable<MyAcademicSemesterListItemDto> semesters,
        DateTime? utcNow = null)
    {
        var items = semesters as IList<MyAcademicSemesterListItemDto> ?? semesters.ToList();
        if (items.Count == 0)
        {
            return null;
        }

        var now = utcNow ?? DateTime.UtcNow;
        var started = items
            .Where(semester => semester.StartDate <= now)
            .ToList();

        var current = started
            .Where(semester => semester.EndDate >= now)
            .OrderByDescending(semester => semester.StartDate)
            .FirstOrDefault();

        if (current is not null)
        {
            return current.Id;
        }

        var lastStarted = started
            .OrderByDescending(semester => semester.StartDate)
            .FirstOrDefault();

        if (lastStarted is not null)
        {
            return lastStarted.Id;
        }

        return items
            .OrderBy(semester => semester.StartDate)
            .First()
            .Id;
    }
}
