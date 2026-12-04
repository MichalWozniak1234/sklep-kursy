using Sklep.Models.DTO.CourseImages;
using Sklep.Models.Paging;
using Sklep.Models.Requests.CourseImages;

namespace Sklep.Interfaces.Services;

public interface ICourseImageLibraryService
{
    Task<PagedResult<CourseImageLibraryItemDto>> GetListAsync(CourseImageLibraryListQuery query);
    Task<CourseImageLibraryItemDto> UploadAsync(
        int categoryId,
        Stream content,
        string contentType,
        string originalFileName);
    Task<CourseImageLibraryItemDto?> UpdateAsync(int id, int categoryId, bool isActive);
    Task<bool> DeleteAsync(int id);
}
