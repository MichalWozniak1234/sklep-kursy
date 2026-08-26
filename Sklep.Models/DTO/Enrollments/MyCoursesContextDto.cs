namespace Sklep.Models.DTO.Enrollments;

public class MyCoursesContextDto
{
    public IList<MyStudyPlanListItemDto> StudyPlans { get; set; } = new List<MyStudyPlanListItemDto>();
    public int? DefaultProgramSemesterNumber { get; set; }
    public IList<MyProgramSemesterListItemDto> ProgramSemesters { get; set; } = new List<MyProgramSemesterListItemDto>();
    public IList<MyAcademicSemesterListItemDto> ShopAcademicSemesters { get; set; } = new List<MyAcademicSemesterListItemDto>();
    public int? DefaultShopAcademicSemesterId { get; set; }
    public IList<MyAcademicSemesterListItemDto> AcademicSemesters { get; set; } = new List<MyAcademicSemesterListItemDto>();
    public int? DefaultAcademicSemesterId { get; set; }
    public string SelectedPlanFieldOfStudy { get; set; } = string.Empty;
    public string SelectedPlanSpecializations { get; set; } = string.Empty;
}
