using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Enrollments;

namespace Sklep.Services.Services;

public class PortalStudentGradeService : IPortalStudentGradeService
{
    private readonly IPortalStudentGradeRepository _portalStudentGradeRepository;

    public PortalStudentGradeService(IPortalStudentGradeRepository portalStudentGradeRepository)
    {
        _portalStudentGradeRepository = portalStudentGradeRepository;
    }

    public Task<MyEnrollmentGradesDto?> GetGradesForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId) =>
        _portalStudentGradeRepository.GetGradesForStudentUserAsync(studentUserId, courseId, deliveryId);

    public Task<MyEnrollmentGradeStatsDto> GetGradeStatsForStudentUserAsync(
        string studentUserId,
        int courseId,
        int deliveryId) =>
        _portalStudentGradeRepository.GetGradeStatsForStudentUserAsync(studentUserId, courseId, deliveryId);

    public Task<IList<MyEnrollmentFinalGradeListItemDto>> GetFinalGradesForStudentUserAsync(
        string studentUserId) =>
        _portalStudentGradeRepository.GetFinalGradesForStudentUserAsync(studentUserId);
}
