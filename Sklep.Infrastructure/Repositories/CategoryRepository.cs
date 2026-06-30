using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.Categories;
using Sklep.Models.Requests.Categories;

namespace Sklep.Infrastructure.Repositories;

public class CategoryRepository : BaseRepository, ICategoryRepository
{
    private static readonly Regex IconPattern = new(@"^bi-[a-z0-9-]+$", RegexOptions.Compiled);

    public CategoryRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<CategoryDto>> GetAllAsync()
    {
        return await Context.Categories
            .AsNoTracking()
            .OrderBy(category => category.Name)
            .Select(category => new CategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                Icon = category.Icon,
                IsVisibleOnPortal = category.IsVisibleOnPortal
            })
            .ToListAsync();
    }

    public async Task<IList<CategoryDto>> GetPublicListAsync()
    {
        return await Context.Categories
            .AsNoTracking()
            .Where(category => !category.IsDeleted && category.IsVisibleOnPortal)
            .OrderBy(category => category.Name)
            .Select(category => new CategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                Icon = category.Icon,
                IsVisibleOnPortal = category.IsVisibleOnPortal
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
                Name = category.Name,
                Icon = category.Icon,
                IsVisibleOnPortal = category.IsVisibleOnPortal
            })
            .FirstOrDefaultAsync();
    }

    public async Task<CategoryDto> AddAsync(CreateCategoryRequest request)
    {
        ValidateRequest(request.Name, request.Icon);

        var category = new Category
        {
            Name = request.Name.Trim(),
            Icon = NormalizeIcon(request.Icon),
            IsVisibleOnPortal = request.IsVisibleOnPortal
        };

        Context.Categories.Add(category);

        await Context.SaveChangesAsync();

        return await GetByIdAsync(category.Id)
            ?? throw new InvalidOperationException("Nie udało się pobrać zapisanej kategorii.");
    }

    public async Task<CategoryDto?> UpdateAsync(UpdateCategoryRequest request)
    {
        ValidateRequest(request.Name, request.Icon);

        var category = await Context.Categories
            .FirstOrDefaultAsync(item => item.Id == request.Id);

        if (category is null)
        {
            return null;
        }

        category.Name = request.Name.Trim();
        category.Icon = NormalizeIcon(request.Icon);
        category.IsVisibleOnPortal = request.IsVisibleOnPortal;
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

    private static void ValidateRequest(string name, string icon)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new InvalidOperationException("Nazwa kategorii jest wymagana.");
        }

        var normalizedIcon = NormalizeIcon(icon);
        if (!IconPattern.IsMatch(normalizedIcon))
        {
            throw new InvalidOperationException("Ikona kategorii ma nieprawidlowy format.");
        }
    }

    private static string NormalizeIcon(string icon)
    {
        return string.IsNullOrWhiteSpace(icon) ? "bi-tag" : icon.Trim();
    }
}
