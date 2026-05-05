using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Categories;

namespace Sklep.Infrastructure.Repositories;

public class CategoryRepository : BaseRepository, ICategoryRepository
{
    public CategoryRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<CategoryDto>> GetAllAsync()
    {
        return await Context.Categories
            .AsNoTracking()
            .OrderBy(category => category.Name)
            .Select(category => new CategoryDto
            {
                Id = category.Id,
                Name = category.Name
            })
            .ToListAsync();
    }

    public async Task<CategoryDto?> GetByIdAsync(int id)
    {
        return await Context.Categories
            .AsNoTracking()
            .Where(category => category.Id == id)
            .Select(category => new CategoryDto
            {
                Id = category.Id,
                Name = category.Name
            })
            .FirstOrDefaultAsync();
    }

    public async Task<CategoryDto> AddAsync(string name)
    {
        var category = new Category
        {
            Name = name
        };

        Context.Categories.Add(category);

        await Context.SaveChangesAsync();

        return await GetByIdAsync(category.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanej kategorii.");
    }

    public async Task<CategoryDto?> UpdateNameAsync(int id, string name)
    {
        var category = await Context.Categories
            .FirstOrDefaultAsync(item => item.Id == id);

        if (category is null)
        {
            return null;
        }

        category.Name = name;
        await Context.SaveChangesAsync();

        return await GetByIdAsync(category.Id);
    }

    public async Task<bool> HasActiveSubjectsAsync(int id)
    {
        return await Context.Subjects
            .AnyAsync(subject => subject.CategoryId == id);
    }

    public async Task<bool> SoftDeleteAsync(int id)
    {
        var category = await Context.Categories
            .FirstOrDefaultAsync(item => item.Id == id);

        if (category is null)
        {
            return false;
        }

        category.IsDeleted = true;
        await Context.SaveChangesAsync();

        return true;
    }
}
