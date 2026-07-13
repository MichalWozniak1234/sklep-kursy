using Sklep.Models.DTO.CourseImages;

namespace Sklep.Interfaces.Repositories;

public interface ICourseImageLibraryRepository
{
    Task<IList<CourseImageLibraryItemDto>> GetListAsync(int? categoryId);
    Task<CourseImageLibraryItemDto?> GetByIdAsync(int id);
    Task<CourseImageLibraryItemDto> AddAsync(
        int categoryId,
        string fileName,
        string imageUrl,
        bool isAiGenerated);
    Task<CourseImageLibraryItemDto?> UpdateAsync(int id, int categoryId, bool isActive);
    Task<bool> SoftDeleteAsync(int id);
    Task<bool> CategoryExistsAsync(int categoryId);
    Task<CourseImageLibraryItemDto?> GetRandomActiveByCourseSubjectCategoryAsync(int courseId);
}
