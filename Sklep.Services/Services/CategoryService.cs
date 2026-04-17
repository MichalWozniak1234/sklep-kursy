using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Categories;
using Sklep.Models.Requests.Categories;
using Sklep.Services.Abstrakcja;

namespace Sklep.Services.Services
{
    public class CategoryService : BaseService, ICategoryService
    {
        public CategoryService(SklepDbContext context)
            : base(context)
        {
        }

        public async Task<IList<CategoryDto>> GetAllCategories()
        {
            return await _context.Categories
                .Where(category => !category.IsDeleted)
                .OrderBy(category => category.Name)
                .Select(category => new CategoryDto
                {
                    Id = category.Id,
                    Name = category.Name
                })
                .ToListAsync();
        }

        public async Task<CategoryDto?> GetCategory(int id)
        {
            return await _context.Categories
                .Where(category => !category.IsDeleted && category.Id == id)
                .Select(category => new CategoryDto
                {
                    Id = category.Id,
                    Name = category.Name
                })
                .FirstOrDefaultAsync();
        }

        public async Task CreateCategory(CreateCategoryRequest request)
        {
            var category = new Category
            {
                Name = request.Name
            };

            _context.Categories.Add(category);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateCategory(UpdateCategoryRequest request)
        {
            var categoryFromDb = await _context.Categories
                .FirstOrDefaultAsync(category => category.Id == request.Id && !category.IsDeleted);

            if (categoryFromDb is null)
            {
                return;
            }

            categoryFromDb.Name = request.Name;
            categoryFromDb.EditDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }

        public async Task DeleteCategory(int id)
        {
            var category = await _context.Categories
                .Include(item => item.Subjects)
                .FirstOrDefaultAsync(category => category.Id == id);

            if (category is null)
            {
                return;
            }

            if (category.IsDeleted)
            {
                return;
            }

            if (category.Subjects.Any(subject => !subject.IsDeleted))
            {
                throw new InvalidOperationException("Nie można usunąć kategorii, która jest przypisana do przedmiotów.");
            }

            category.IsDeleted = true;
            category.DeleteDatetimeAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
        }
    }
}
