using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class Specialization : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ICollection<StudyPlanSpecialization> StudyPlanSpecializations { get; set; } =
        new List<StudyPlanSpecialization>();
    public ICollection<StudentGroup> StudentGroups { get; set; } = new List<StudentGroup>();
}
