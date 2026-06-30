namespace Sklep.Models.DTO.Enrollments;

public class MyCoursesContextDto
{
    public IList<MyStudyPlanListItemDto> StudyPlans { get; set; } = new List<MyStudyPlanListItemDto>();
    public int? DefaultProgramSemesterNumber { get; set; }
    public IList<MyProgramSemesterListItemDto> ProgramSemesters { get; set; } = new List<MyProgramSemesterListItemDto>();
    public IList<MyAcademicSemesterListItemDto> ShopAcademicSemesters { get; set; } = new List<MyAcademicSemesterListItemDto>();
    public string SelectedPlanFieldOfStudy { get; set; } = string.Empty;
    public string SelectedPlanSpecializations { get; set; } = string.Empty;
}
