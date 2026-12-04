using Sklep.Models.DTO.Enrollments;

namespace Sklep.Interfaces.Services;

public interface IPortalMyCoursesService
{
    Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(
        string studentUserId,
        string? source = null,
        int? studyPlanId = null,
        int? programSemesterNumber = null,
        int? academicSemesterId = null);
    Task<MyCoursesContextDto> GetMyCoursesContextAsync(string studentUserId, int? studyPlanId = null);
    Task<int> CountMyProgramCoursesAsync(string studentUserId);
    Task<MyEnrollmentCourseDetailDto?> GetMyCourseDetailForStudentUserAsync(string studentUserId, int courseId);
}
