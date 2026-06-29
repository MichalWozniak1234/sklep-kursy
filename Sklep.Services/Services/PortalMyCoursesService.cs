using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Services.Services;

public class PortalMyCoursesService : IPortalMyCoursesService
{
    private readonly IEnrollmentRepository _enrollmentRepository;
    private readonly IPortalStudyPlanRepository _portalStudyPlanRepository;

    public PortalMyCoursesService(
        IEnrollmentRepository enrollmentRepository,
        IPortalStudyPlanRepository portalStudyPlanRepository)
    {
        _enrollmentRepository = enrollmentRepository;
        _portalStudyPlanRepository = portalStudyPlanRepository;
    }

    public async Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(
        string studentUserId,
        int? studyPlanId = null,
        int? academicSemesterId = null)
    {
        HashSet<int>? studyPlanCourseIds = null;
        if (studyPlanId.HasValue)
        {
            studyPlanCourseIds = await _portalStudyPlanRepository.GetAccessibleCourseIdsForPlanAsync(
                studentUserId,
                studyPlanId.Value,
                academicSemesterId);
        }

        return await _enrollmentRepository.GetMyCoursesForStudentUserAsync(
            studentUserId,
            studyPlanCourseIds,
            academicSemesterId);
    }

    public Task<IList<MyAcademicSemesterListItemDto>> GetMyAcademicSemestersForStudentUserAsync(string studentUserId)
    {
        return _enrollmentRepository.GetMyAcademicSemestersForStudentUserAsync(studentUserId);
    }

    public Task<MyEnrollmentCourseDetailDto?> GetMyCourseDetailForStudentUserAsync(
        string studentUserId,
        int courseId)
    {
        return _enrollmentRepository.GetMyCourseDetailForStudentUserAsync(studentUserId, courseId);
    }
}
