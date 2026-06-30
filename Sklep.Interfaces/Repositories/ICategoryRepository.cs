using Sklep.Models.DTO.Categories;
using Sklep.Models.Requests.Categories;

namespace Sklep.Interfaces.Repositories;

public interface ICategoryRepository
{
    Task<IList<CategoryDto>> GetAllAsync();
    Task<IList<CategoryDto>> GetPublicListAsync();
    Task<CategoryDto?> GetByIdAsync(int id);
    Task<CategoryDto> AddAsync(CreateCategoryRequest request);
    Task<CategoryDto?> UpdateAsync(UpdateCategoryRequest request);
    Task<bool> HasActiveSubjectsAsync(int id);
    Task<bool> SoftDeleteAsync(int id);
}
