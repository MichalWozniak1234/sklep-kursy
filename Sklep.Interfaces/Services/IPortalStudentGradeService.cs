using Sklep.Models.DTO.Enrollments;

namespace Sklep.Interfaces.Services;

public interface IPortalStudentGradeService
{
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
        int? studyPlanId = null,
        int? programSemesterNumber = null);
    Task<int> CountIssuedFinalGradesForStudentUserAsync(string studentUserId);
    Task<MyEnrollmentFinalGradesPlanSummaryDto?> GetFinalGradesPlanSummaryForStudentUserAsync(
        string studentUserId,
        int studyPlanId);
}
