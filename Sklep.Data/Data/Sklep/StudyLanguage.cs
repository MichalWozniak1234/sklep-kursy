using Sklep.Data.Data.Abstrakcja;

namespace Sklep.Data.Data.Sklep;

public class StudyLanguage : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ICollection<StudyPlan> StudyPlans { get; set; } = new List<StudyPlan>();
}
