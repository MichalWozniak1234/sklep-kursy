using Sklep.Models.DTO.Course;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Course;

namespace Sklep.Interfaces.Services
{
    public interface ICourseService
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
        Task<CourseFormDto?> UploadCourseImageAsync(
            int courseId,
            Stream content,
            string contentType,
            string originalFileName);
        Task<CourseFormDto?> DeleteCourseImageAsync(int courseId);
        Task<CourseFormDto?> SelectCourseImageFromLibraryAsync(int courseId, int imageId);
        Task<CourseFormDto?> RandomizeCourseImageFromSubjectCategoryAsync(int courseId);
        Task<CourseFormDto?> GenerateCourseAiImageAsync(int courseId);
        Task<CourseStatusSyncResultDto> SyncStatusesBySemesterAsync();
    }
}
