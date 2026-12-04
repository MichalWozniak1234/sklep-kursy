using Sklep.Models.DTO.Enrollments;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Enrollments;

namespace Sklep.Interfaces.Repositories;

public interface IEnrollmentRepository
{
    Task<PagedResult<EnrollmentListItemDto>> GetEnrollmentListAsync(EnrollmentListQuery query);
    Task<IList<MyEnrollmentCourseListItemDto>> GetMyCoursesForStudentUserAsync(
        string studentUserId,
        HashSet<int>? studyPlanCourseIds = null,
        int? academicSemesterId = null,
        bool shopOnly = false);
    Task<IList<MyAcademicSemesterListItemDto>> GetShopAcademicSemestersForStudentUserAsync(string studentUserId);
    Task<IList<MyAcademicSemesterListItemDto>> GetMyAcademicSemestersForStudentUserAsync(string studentUserId);
    Task<MyEnrollmentCourseDetailDto?> GetMyCourseDetailForStudentUserAsync(string studentUserId, int courseId);
    Task<EnrollmentFormDto?> GetEnrollmentFormByIdAsync(int id);
    Task UpdateStatusAsync(UpdateEnrollmentStatusRequest request);
}
