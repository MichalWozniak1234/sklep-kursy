using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Services.Services;

public class PortalStudyPlanService : IPortalStudyPlanService
{
    private readonly IPortalStudyPlanRepository _portalStudyPlanRepository;

    public PortalStudyPlanService(IPortalStudyPlanRepository portalStudyPlanRepository)
    {
        _portalStudyPlanRepository = portalStudyPlanRepository;
    }

    public Task<IList<MyStudyPlanListItemDto>> GetMyStudyPlansAsync(string userId) =>
        _portalStudyPlanRepository.GetMyStudyPlansAsync(userId);

    public Task<MyStudyPlanDetailDto?> GetMyStudyPlanDetailAsync(string userId, int planId) =>
        _portalStudyPlanRepository.GetMyStudyPlanDetailAsync(userId, planId);

    public Task<MyStudyPlanSemesterDetailDto?> GetMyStudyPlanSemesterAsync(
        string userId,
        int planId,
        int semesterNumber) =>
        _portalStudyPlanRepository.GetMyStudyPlanSemesterAsync(userId, planId, semesterNumber);

    public Task<HashSet<int>> GetAccessibleCourseIdsForPlanAsync(
        string userId,
        int planId,
        int? academicSemesterId) =>
        _portalStudyPlanRepository.GetAccessibleCourseIdsForPlanAsync(userId, planId, academicSemesterId);
}
