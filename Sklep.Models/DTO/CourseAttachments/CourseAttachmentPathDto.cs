namespace Sklep.Models.DTO.CourseAttachments;

public class CourseAttachmentPathDto
{
    public int CourseId { get; init; }

    public string Category { get; init; } = string.Empty;

    public int EntityId { get; init; }

    public string StoredFileName { get; init; } = string.Empty;
}
