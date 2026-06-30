namespace Sklep.Models.DTO.StudyPlans;

public class StudyPlanFormDto
{
    public int Id { get; set; }
    public int Type { get; set; }
    public string TypeLabel { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int SortOrder { get; set; }
    public int SemesterCount { get; set; }
    public string BadgeLabel { get; set; } = string.Empty;
    public int? UniversityId { get; set; }
    public string UniversityName { get; set; } = string.Empty;
    public int? FieldOfStudyId { get; set; }
    public string FieldOfStudy { get; set; } = string.Empty;
    public int? DeliveryModeId { get; set; }
    public string StudyForm { get; set; } = string.Empty;
    public int? StudyTypeId { get; set; }
    public string StudyType { get; set; } = string.Empty;
    public int? StudyLanguageId { get; set; }
    public string Language { get; set; } = string.Empty;
    public int? StudyYearsStart { get; set; }
    public int? StudyYearsEnd { get; set; }
    public int FirstSemesterType { get; set; } = 0;
    public int? FacultyId { get; set; }
    public string FacultyName { get; set; } = string.Empty;
    public IList<int> SpecializationIds { get; set; } = new List<int>();
    public string Specializations { get; set; } = string.Empty;
    public int? AdvisorWorkerId { get; set; }
    public string AdvisorFullName { get; set; } = string.Empty;
    public IList<StudyPlanSemesterDto> Semesters { get; set; } = new List<StudyPlanSemesterDto>();
    public IList<StudyPlanUnlockRuleDto> UnlockRules { get; set; } = new List<StudyPlanUnlockRuleDto>();
    public IList<StudyPlanStudentAssignmentDto> Students { get; set; } = new List<StudyPlanStudentAssignmentDto>();
}
