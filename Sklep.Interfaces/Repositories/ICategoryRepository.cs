using Sklep.Models.DTO.Categories;

namespace Sklep.Interfaces.Repositories;

public interface ICategoryRepository
{
    Task<IList<CategoryDto>> GetAllAsync();
    Task<CategoryDto?> GetByIdAsync(int id);
    Task<CategoryDto> AddAsync(string name);
    Task<CategoryDto?> UpdateNameAsync(int id, string name);
    Task<bool> HasActiveSubjectsAsync(int id);
    Task<bool> SoftDeleteAsync(int id);
}
