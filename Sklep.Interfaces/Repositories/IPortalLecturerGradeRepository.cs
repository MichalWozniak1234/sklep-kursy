using Sklep.Models.DTO.LecturerCourses;
using Sklep.Models.Requests.LecturerCourses;

namespace Sklep.Interfaces.Repositories;

public interface IPortalLecturerGradeRepository
{
    Task<bool> LecturerHasAccessToCourseAsync(string userId, int courseId);
    Task<IList<LecturerCourseGradeComponentDto>> GetComponentsAsync(
        string userId,
        int courseId,
        int deliveryId);
    Task<LecturerCourseGradeComponentDto?> CreateComponentAsync(
        string userId,
        int courseId,
        CreateLecturerCourseGradeComponentRequest request);
    Task<LecturerCourseGradeComponentDto?> UpdateComponentAsync(
        string userId,
        int courseId,
        UpdateLecturerCourseGradeComponentRequest request);
    Task<bool> DeleteComponentAsync(string userId, int courseId, int componentId);
    Task<LecturerCourseGradeSheetDto?> GetGradeSheetAsync(
        string userId,
        int courseId,
        int deliveryId);
    Task<LecturerCourseGradeSheetDto?> SaveGradesAsync(
        string userId,
        int courseId,
        int deliveryId,
        SaveLecturerCourseGradeRequest request);
    Task<LecturerCourseGradeStatsDto> GetGradeStatsAsync(
        string userId,
        int courseId,
        int deliveryId);
    Task<LecturerCourseFinalGradeSheetDto?> GetFinalGradeSheetAsync(string userId, int courseId);
    Task<LecturerCourseFinalGradeSheetDto?> SaveFinalGradesAsync(
        string userId,
        int courseId,
        SaveLecturerCourseFinalGradesRequest request);
    Task<LecturerCourseJournalDto?> GetJournalForLecturerUserAsync(
        string userId,
        int courseId,
        int deliveryId,
        int page = 1,
        int pageSize = 40);
}
