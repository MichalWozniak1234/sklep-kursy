using Sklep.Models.DTO.Categories;
using Sklep.Models.Requests.Categories;

namespace Sklep.Interfaces.Services
{
    public interface ICategoryService
    {
        Task<IList<CategoryDto>> GetAllCategories();
        Task<IList<CategoryDto>> GetPublicCategories();

        Task<CategoryDto?> GetCategory(int id);

        Task<CategoryDto> CreateCategory(CreateCategoryRequest request);

        Task<CategoryDto?> UpdateCategory(UpdateCategoryRequest request);

        Task DeleteCategory(int id);
    }
}
