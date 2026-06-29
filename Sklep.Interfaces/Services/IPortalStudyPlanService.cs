using Sklep.Models.DTO.Enrollments;

namespace Sklep.Interfaces.Services;

public interface IPortalStudyPlanService
{
    Task<IList<MyStudyPlanListItemDto>> GetMyStudyPlansAsync(string userId);
    Task<MyStudyPlanDetailDto?> GetMyStudyPlanDetailAsync(string userId, int planId);
    Task<MyStudyPlanSemesterDetailDto?> GetMyStudyPlanSemesterAsync(string userId, int planId, int semesterNumber);
    Task<HashSet<int>> GetAccessibleCourseIdsForPlanAsync(string userId, int planId, int? academicSemesterId);
}
