namespace Sklep.Models;

public static class CourseMaterialFolderRules
{
    public const int MaxDepth = 5;
    public const int MaxNameLength = 120;

    public static string NormalizeName(string? name)
    {
        var trimmed = name?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(trimmed))
        {
            throw new InvalidOperationException("Nazwa folderu jest wymagana.");
        }

        if (trimmed.Length > MaxNameLength)
        {
            throw new InvalidOperationException($"Nazwa folderu może mieć co najwyżej {MaxNameLength} znaków.");
        }

        return trimmed;
    }

    public static int CountDepth(IReadOnlyDictionary<int, int?> parentById, int? parentFolderId)
    {
        var depth = 1;
        var current = parentFolderId;
        var seen = new HashSet<int>();

        while (current.HasValue)
        {
            if (!seen.Add(current.Value))
            {
                throw new InvalidOperationException("Nie można utworzyć cyklu w folderach.");
            }

            depth++;
            if (!parentById.TryGetValue(current.Value, out var parent))
            {
                break;
            }

            current = parent;
        }

        return depth;
    }

    public static void EnsureDepth(int depth)
    {
        if (depth > MaxDepth)
        {
            throw new InvalidOperationException(
                $"Folder może być zagnieżdżony maksymalnie na {MaxDepth} poziomach.");
        }
    }

    public static void EnsureNoCycle(IReadOnlyDictionary<int, int?> parentById, int folderId, int? newParentId)
    {
        var current = newParentId;
        var seen = new HashSet<int>();

        while (current.HasValue)
        {
            if (current.Value == folderId || !seen.Add(current.Value))
            {
                throw new InvalidOperationException("Nie można przenieść folderu do jego potomka.");
            }

            if (!parentById.TryGetValue(current.Value, out var parent))
            {
                break;
            }

            current = parent;
        }
    }
}
