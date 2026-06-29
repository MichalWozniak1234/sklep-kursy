using Sklep.Models.DTO.Enrollments;

namespace Sklep.Interfaces.Services;

public interface IPortalMyCoursesService
{
    Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(
        string studentUserId,
        int? studyPlanId = null,
        int? academicSemesterId = null);
    Task<IList<MyAcademicSemesterListItemDto>> GetMyAcademicSemestersForStudentUserAsync(string studentUserId);
    Task<MyEnrollmentCourseDetailDto?> GetMyCourseDetailForStudentUserAsync(string studentUserId, int courseId);
}
