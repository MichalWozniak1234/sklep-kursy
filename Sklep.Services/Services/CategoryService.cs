using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Categories;
using Sklep.Models.Requests.Categories;

namespace Sklep.Services.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    public async Task<IList<CategoryDto>> GetAllCategories()
    {
        return await _categoryRepository.GetAllAsync();
    }

    public async Task<IList<CategoryDto>> GetPublicCategories()
    {
        return await _categoryRepository.GetPublicListAsync();
    }

    public async Task<CategoryDto?> GetCategory(int id)
    {
        return await _categoryRepository.GetByIdAsync(id);
    }

    public async Task<CategoryDto> CreateCategory(CreateCategoryRequest request)
    {
        return await _categoryRepository.AddAsync(request);
    }

    public async Task<CategoryDto?> UpdateCategory(UpdateCategoryRequest request)
    {
        return await _categoryRepository.UpdateAsync(request);
    }

    public async Task DeleteCategory(int id)
    {
        if (await _categoryRepository.HasActiveSubjectsAsync(id))
        {
            throw new InvalidOperationException("Nie można usunąć kategorii, która jest przypisana do przedmiotów.");
        }

        await _categoryRepository.SoftDeleteAsync(id);
    }
}
