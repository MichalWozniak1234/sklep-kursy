using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Services.Services;

public class PortalLecturerGradeService : IPortalLecturerGradeService
{
    private readonly IPortalLecturerGradeRepository _portalLecturerGradeRepository;

    public PortalLecturerGradeService(IPortalLecturerGradeRepository portalLecturerGradeRepository)
    {
        _portalLecturerGradeRepository = portalLecturerGradeRepository;
    }

    public Task<IList<LecturerCourseGradeComponentDto>> GetComponentsAsync(
        string userId,
        int courseId,
        int deliveryId) =>
        _portalLecturerGradeRepository.GetComponentsAsync(userId, courseId, deliveryId);

    public Task<LecturerCourseGradeComponentDto?> CreateComponentAsync(
        string userId,
        int courseId,
        CreateLecturerCourseGradeComponentRequest request) =>
        _portalLecturerGradeRepository.CreateComponentAsync(userId, courseId, request);

    public Task<LecturerCourseGradeComponentDto?> UpdateComponentAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseGradeComponentRequest request) =>
        _portalLecturerGradeRepository.UpdateComponentAsync(userId, courseId, request);

    public Task<bool> DeleteComponentAsync(string userId, int courseId, int componentId) =>
        _portalLecturerGradeRepository.DeleteComponentAsync(userId, courseId, componentId);

    public Task<LecturerCourseGradeSheetDto?> GetGradeSheetAsync(
        string userId,
        int courseId,
        int deliveryId) =>
        _portalLecturerGradeRepository.GetGradeSheetAsync(userId, courseId, deliveryId);

    public Task<LecturerCourseGradeSheetDto?> SaveGradesAsync(
        string userId,
        int courseId,
        int deliveryId,
        SaveLecturerCourseGradeRequest request) =>
        _portalLecturerGradeRepository.SaveGradesAsync(userId, courseId, deliveryId, request);

    public Task<LecturerCourseGradeStatsDto> GetGradeStatsAsync(
        string userId,
        int courseId,
        int deliveryId) =>
        _portalLecturerGradeRepository.GetGradeStatsAsync(userId, courseId, deliveryId);

    public Task<LecturerCourseFinalGradeSheetDto?> GetFinalGradeSheetAsync(string userId, int courseId) =>
        _portalLecturerGradeRepository.GetFinalGradeSheetAsync(userId, courseId);

    public Task<LecturerCourseFinalGradeSheetDto?> SaveFinalGradesAsync(
        string userId,
        int courseId,
        SaveLecturerCourseFinalGradesRequest request) =>
        _portalLecturerGradeRepository.SaveFinalGradesAsync(userId, courseId, request);

    public Task<LecturerCourseJournalDto?> GetJournalForLecturerUserAsync(
        string userId,
        int courseId,
        int deliveryId,
        int page = 1,
        int pageSize = 40) =>
        _portalLecturerGradeRepository.GetJournalForLecturerUserAsync(
            userId,
            courseId,
            deliveryId,
            page,
            pageSize);
}
