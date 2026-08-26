using Sklep.Data.Data.Abstrakcja;
using Sklep.Models.Syllabus;

namespace Sklep.Data.Data.Sklep;

public class SyllabusSectionDefinition : Rekord
{
    public int Id { get; set; }
    public string Key { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public SyllabusSectionKind Kind { get; set; }
    public int SortOrder { get; set; }
    public bool IsSystem { get; set; }
    public bool IsEnabled { get; set; } = true;
    public ICollection<CourseSyllabusSection> CourseSections { get; set; } = new List<CourseSyllabusSection>();
}
