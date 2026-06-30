namespace Sklep.Models.Requests.StudyPlans;

public class CreateStudyPlanRequest
{
    public int Type { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
    public int SemesterCount { get; set; } = 1;
    public string BadgeLabel { get; set; } = string.Empty;
    public int? UniversityId { get; set; }
    public int? FieldOfStudyId { get; set; }
    public int? DeliveryModeId { get; set; }
    public int? StudyTypeId { get; set; }
    public int? StudyLanguageId { get; set; }
    public int? StudyYearsStart { get; set; }
    public int? StudyYearsEnd { get; set; }
    public int FirstSemesterType { get; set; } = 0;
    public int? FacultyId { get; set; }
    public IList<int> SpecializationIds { get; set; } = new List<int>();
    public int? AdvisorWorkerId { get; set; }
}
