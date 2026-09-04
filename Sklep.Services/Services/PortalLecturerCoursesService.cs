using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.LecturerCourses;

namespace Sklep.Services.Services;

public class PortalLecturerCoursesService : IPortalLecturerCoursesService
{
    private readonly IPortalLecturerCourseRepository _portalLecturerCourseRepository;

    public PortalLecturerCoursesService(IPortalLecturerCourseRepository portalLecturerCourseRepository)
    {
        _portalLecturerCourseRepository = portalLecturerCourseRepository;
    }

    public Task<IList<MyLecturerCourseListItemDto>> GetMyCoursesForLecturerUserAsync(
        string userId,
        int? semesterId = null)
    {
        return _portalLecturerCourseRepository.GetMyCoursesForLecturerUserAsync(userId, semesterId);
    }

    public Task<int> CountMyActiveCoursesForLecturerUserAsync(string userId) =>
        _portalLecturerCourseRepository.CountMyActiveCoursesForLecturerUserAsync(userId);

    public Task<LecturerCoursesContextDto> GetCoursesContextForLecturerUserAsync(string userId)
    {
        return _portalLecturerCourseRepository.GetCoursesContextForLecturerUserAsync(userId);
    }

    public Task<MyLecturerCourseDetailDto?> GetMyCourseDetailForLecturerUserAsync(string userId, int courseId)
    {
        return _portalLecturerCourseRepository.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
    }
}
