using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class CourseSyllabusSection : Rekord
{
    public int Id { get; set; }
    public int CourseSyllabusId { get; set; }
    public CourseSyllabus? CourseSyllabus { get; set; }
    public int SectionDefinitionId { get; set; }
    public SyllabusSectionDefinition? SectionDefinition { get; set; }
    public string ContentJson { get; set; } = "{}";
}
