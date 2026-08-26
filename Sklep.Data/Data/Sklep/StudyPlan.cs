using Sklep.Data.Data.Abstrakcja;
using Sklep.Data.Data.Sklep.Enums;

namespace Sklep.Data.Data.Sklep;

public class StudyPlan : Rekord
{
    public int Id { get; set; }
    public StudyPlanType Type { get; set; } = StudyPlanType.DegreeProgram;
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
    public int SemesterCount { get; set; } = 1;
    public string BadgeLabel { get; set; } = string.Empty;
    public int? UniversityId { get; set; }
    public University? University { get; set; }
    public int? FieldOfStudyId { get; set; }
    public FieldOfStudy? FieldOfStudy { get; set; }
    public int? DeliveryModeId { get; set; }
    public DeliveryMode? DeliveryMode { get; set; }
    public int? StudyTypeId { get; set; }
    public StudyType? StudyType { get; set; }
    public int? StudyLanguageId { get; set; }
    public StudyLanguage? StudyLanguage { get; set; }
    public int? StudyYearsStart { get; set; }
    public int? StudyYearsEnd { get; set; }
    public SemesterType FirstSemesterType { get; set; } = SemesterType.Winter;
    public int? FacultyId { get; set; }
    public Faculty? Faculty { get; set; }
    public int? AdvisorWorkerId { get; set; }
    public Worker? AdvisorWorker { get; set; }
    public ICollection<StudyPlanSemester> Semesters { get; set; } = new List<StudyPlanSemester>();
    public ICollection<StudyPlanUnlockRule> UnlockRules { get; set; } = new List<StudyPlanUnlockRule>();
    public ICollection<StudentStudyPlan> StudentStudyPlans { get; set; } = new List<StudentStudyPlan>();
    public ICollection<StudentGroup> StudentGroups { get; set; } = new List<StudentGroup>();
    public ICollection<StudyPlanTuitionRate> TuitionRates { get; set; } = new List<StudyPlanTuitionRate>();
    public ICollection<StudentBillingAgreement> BillingAgreements { get; set; } =
        new List<StudentBillingAgreement>();
    public ICollection<StudyPlanSpecialization> StudyPlanSpecializations { get; set; } =
        new List<StudyPlanSpecialization>();
}
