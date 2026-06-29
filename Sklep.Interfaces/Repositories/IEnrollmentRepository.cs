using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Interfaces.Repositories;

public interface IEnrollmentRepository
{
    Task<IList<EnrollmentListItemDto>> GetEnrollmentListAsync();
    Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(
        string studentUserId,
        HashSet<int>? studyPlanCourseIds = null,
        int? academicSemesterId = null);
    Task<IList<MyAcademicSemesterListItemDto>> GetMyAcademicSemestersForStudentUserAsync(string studentUserId);
    Task<MyEnrollmentCourseDetailDto?> GetMyCourseDetailForStudentUserAsync(string studentUserId, int courseId);
    Task<EnrollmentFormDto?> GetEnrollmentFormByIdAsync(int id);
    Task UpdateStatusAsync(UpdateEnrollmentStatusRequest request);
}
