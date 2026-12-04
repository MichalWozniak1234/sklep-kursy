using Sklep.Models.DTO.Enrollments;

namespace Sklep.Interfaces.Repositories;

public interface IPortalStudyPlanRepository
{
    Task<IList<MyStudyPlanListItemDto>> GetMyStudyPlansAsync(string userId);
    Task<int> CountMyStudyPlansAsync(string userId);
    Task<MyStudyPlanDetailDto?> GetMyStudyPlanDetailAsync(string userId, int planId);
    Task<MyStudyPlanSemesterDetailDto?> GetMyStudyPlanSemesterAsync(string userId, int planId, int semesterNumber);
    Task<HashSet<int>> GetAccessibleCourseIdsForPlanAsync(string userId, int planId, int programSemesterNumber);
    Task<HashSet<int>> GetAllAccessibleCourseIdsForPlanAsync(string userId, int planId);
    Task<HashSet<int>> GetAccessibleSubjectIdsForPlanAsync(string userId, int planId);
    Task<IList<MyProgramSemesterListItemDto>> GetProgramSemestersForPlanAsync(string userId, int planId);
    Task<int?> GetDefaultProgramSemesterNumberAsync(string userId);
    Task<(string FieldOfStudy, string Specializations)> GetMyStudyPlanCardContextAsync(string userId, int planId);
}
