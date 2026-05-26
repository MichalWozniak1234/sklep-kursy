using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Services.Services;

public class PortalMyCoursesService : IPortalMyCoursesService
{
    private readonly IEnrollmentRepository _enrollmentRepository;

    public PortalMyCoursesService(IEnrollmentRepository enrollmentRepository)
    {
        _enrollmentRepository = enrollmentRepository;
    }

    public Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(string studentUserId)
    {
        return _enrollmentRepository.GetMyCoursesForStudentUserAsync(studentUserId);
    }
}
