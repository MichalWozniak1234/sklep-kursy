using Sklep.Models.Syllabus;

namespace Sklep.Models.DTO.Syllabus;

public class SyllabusSectionDefinitionDto
{
    public int Id { get; set; }
    public string Key { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public SyllabusSectionKind Kind { get; set; }
    public int SortOrder { get; set; }
    public bool IsSystem { get; set; }
    public bool IsEnabled { get; set; }
}
