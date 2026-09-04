using Sklep.Models.DTO.Course;
using Sklep.Models.DTO.CourseImages;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Course;

namespace Sklep.Interfaces.Repositories;

public interface ICourseRepository
{
    Task<PagedResult<CourseListItemDto>> GetCourseListAsync(CourseListQuery query);
    Task<IList<CourseListItemDto>> GetCourseLookupListAsync();
    Task<IList<CoursePickerDto>> GetCoursePickerItemsAsync();
    Task<CourseFormDto?> GetCourseFormByIdAsync(int id);
    Task<CourseFormDto> CreateCourseAsync(CreateCourseRequest request);
    Task<CourseFormDto?> UpdateCourseAsync(UpdateCourseRequest request);
    Task DeleteCourseAsync(int id);
    Task<bool> IsCodeUniqueAsync(string code, int? excludeCourseId);
    Task<PagedResult<PublicCourseListItemDto>> GetPublicCourseListAsync(PublicCourseListQuery query);
    Task<PublicCourseDetailDto?> GetPublicCourseByIdAsync(int id);
    Task<IList<PublicCourseScheduleItemDto>> GetPublicCourseScheduleByIdAsync(int id);
    Task<bool> UpdateCourseImageUrlAsync(int id, string? imageUrl);
    Task<CourseImageGenerationContextDto?> GetCourseImageGenerationContextAsync(int id);
    Task<CourseStatusSyncResultDto> SyncStatusesBySemesterAsync();
}
