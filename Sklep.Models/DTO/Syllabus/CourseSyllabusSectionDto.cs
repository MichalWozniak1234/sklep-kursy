using Sklep.Models.Syllabus;

namespace Sklep.Models.DTO.Syllabus;

public class CourseSyllabusSectionDto
{
    public int DefinitionId { get; set; }
    public string Key { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public SyllabusSectionKind Kind { get; set; }
    public bool IsSystem { get; set; }
    public int SortOrder { get; set; }
    public object? Content { get; set; }
}
