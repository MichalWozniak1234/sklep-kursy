namespace Sklep.Models.DTO.StudyPlans;

public class AssignStudentsToStudyPlanResult
{
    public StudyPlanFormDto? Plan { get; set; }
    public IList<int> NewlyAssignedStudentProfileIds { get; set; } = new List<int>();
}
