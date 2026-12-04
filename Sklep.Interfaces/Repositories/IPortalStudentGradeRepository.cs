using Sklep.Models.DTO.Enrollments;

namespace Sklep.Interfaces.Repositories;

public interface IPortalStudentGradeRepository
{
    Task<bool> StudentHasAccessToCourseAsync(string studentUserId, int courseId);
    Task<MyEnrollmentGradesDto?> GetGradesForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId);
    Task<MyEnrollmentGradeStatsDto> GetGradeStatsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId);
    Task<IList<MyEnrollmentFinalGradeListItemDto>> GetFinalGradesForStudentUserAsync(
        string studentUserId,
        IReadOnlySet<int>? courseIdsFilter = null);

    Task<int> CountIssuedFinalGradesForStudentUserAsync(string studentUserId);
}
