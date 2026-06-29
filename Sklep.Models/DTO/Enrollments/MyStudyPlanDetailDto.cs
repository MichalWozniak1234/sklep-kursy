namespace Sklep.Models.DTO.Enrollments;

public class MyStudyPlanDetailDto
{
    public int Id { get; set; }
    public int Type { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string BadgeLabel { get; set; } = string.Empty;
    public string UniversityName { get; set; } = string.Empty;
    public int SemesterCount { get; set; }
    public string FieldOfStudy { get; set; } = string.Empty;
    public string StudyForm { get; set; } = string.Empty;
    public string StudyType { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public int? StudyYearsStart { get; set; }
    public int? StudyYearsEnd { get; set; }
    public string FacultyName { get; set; } = string.Empty;
    public string Specializations { get; set; } = string.Empty;
    public string AdvisorFullName { get; set; } = string.Empty;
    public int? CurrentStudentYear { get; set; }
    public IList<MyStudyPlanSemesterSummaryDto> Semesters { get; set; } = new List<MyStudyPlanSemesterSummaryDto>();
}
