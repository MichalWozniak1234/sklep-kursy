namespace Sklep.Models.Requests.StudyPlans;

public class AssignStudentsToStudyPlanRequest
{
    public int StudyPlanId { get; set; }

    /// <summary>
    /// Studenci do dodania (źródło ręczne). Pusta lista nic nie dodaje i nie czyści istniejących przypisań.
    /// </summary>
    public IList<int> StudentProfileIds { get; set; } = new List<int>();

    /// <summary>
    /// Ręczne przypisania do usunięcia. Studentów z grupy usuwa się w module grup.
    /// </summary>
    public IList<int> RemovedStudentProfileIds { get; set; } = new List<int>();

    public int? PrimaryStudentProfileId { get; set; }
}
