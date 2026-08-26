using Sklep.Models.DTO.Course;
using Sklep.Models.DTO.CourseImages;
using Sklep.Models.Requests.Course;

namespace Sklep.Interfaces.Repositories;

public interface ICourseRepository
{
    Task<IList<CourseListItemDto>> GetCourseListAsync();
    Task<IList<CoursePickerDto>> GetCoursePickerItemsAsync();
    Task<CourseFormDto?> GetCourseFormByIdAsync(int id);
    Task<CourseFormDto> CreateCourseAsync(CreateCourseRequest request);
    Task<CourseFormDto?> UpdateCourseAsync(UpdateCourseRequest request);
    Task DeleteCourseAsync(int id);
    Task<bool> IsCodeUniqueAsync(string code, int? excludeCourseId);
    Task<IList<PublicCourseListItemDto>> GetPublicCourseListAsync(
        int? categoryId,
        bool? promoted,
        string? search);
    Task<PublicCourseDetailDto?> GetPublicCourseByIdAsync(int id);
    Task<IList<PublicCourseScheduleItemDto>> GetPublicCourseScheduleByIdAsync(int id);
    Task<bool> UpdateCourseImageUrlAsync(int id, string? imageUrl);
    Task<CourseImageGenerationContextDto?> GetCourseImageGenerationContextAsync(int id);
    Task<CourseStatusSyncResultDto> SyncStatusesBySemesterAsync();
}
