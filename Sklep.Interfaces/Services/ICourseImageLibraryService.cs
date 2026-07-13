using Sklep.Models.DTO.CourseImages;

namespace Sklep.Interfaces.Services;

public interface ICourseImageLibraryService
{
    Task<IList<CourseImageLibraryItemDto>> GetListAsync(int? categoryId);
    Task<CourseImageLibraryItemDto> UploadAsync(
        int categoryId,
        Stream content,
        string contentType,
        string originalFileName);
    Task<CourseImageLibraryItemDto?> UpdateAsync(int id, int categoryId, bool isActive);
    Task<bool> DeleteAsync(int id);
}
