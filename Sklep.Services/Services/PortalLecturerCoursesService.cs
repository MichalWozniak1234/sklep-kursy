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

    public Task<IList<MyLecturerCourseListItemDto>> GetMyCoursesForLecturerUserAsync(string userId)
    {
        return _portalLecturerCourseRepository.GetMyCoursesForLecturerUserAsync(userId);
    }

    public Task<MyLecturerCourseDetailDto?> GetMyCourseDetailForLecturerUserAsync(string userId, int courseId)
    {
        return _portalLecturerCourseRepository.GetMyCourseDetailForLecturerUserAsync(userId, courseId);
    }
}
