using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.CourseImages;

namespace Sklep.Infrastructure.Repositories;

public class CourseImageLibraryRepository : BaseRepository, ICourseImageLibraryRepository
{
    public CourseImageLibraryRepository(SklepDbContext context) : base(context) { }

    public async Task<IList<CourseImageLibraryItemDto>> GetListAsync(int? categoryId)
    {
        var query = Context.CourseImageLibraryItems
            .AsNoTracking()
            .Where(item => !item.IsDeleted);

        if (categoryId.HasValue)
        {
            query = query.Where(item => item.CategoryId == categoryId.Value);
        }

        return await query
            .OrderBy(item => item.Category == null ? string.Empty : item.Category.Name)
            .ThenByDescending(item => item.Id)
            .Select(item => new CourseImageLibraryItemDto
            {
                Id = item.Id,
                FileName = item.FileName,
                ImageUrl = item.ImageUrl,
                CategoryId = item.CategoryId,
                CategoryName = item.Category == null ? string.Empty : item.Category.Name,
                IsActive = item.IsActive,
                IsAiGenerated = item.IsAiGenerated
            })
            .ToListAsync();
    }

    public async Task<CourseImageLibraryItemDto?> GetByIdAsync(int id)
    {
        return await Context.CourseImageLibraryItems
            .AsNoTracking()
            .Where(item => item.Id == id && !item.IsDeleted)
            .Select(item => new CourseImageLibraryItemDto
            {
                Id = item.Id,
                FileName = item.FileName,
                ImageUrl = item.ImageUrl,
                CategoryId = item.CategoryId,
                CategoryName = item.Category == null ? string.Empty : item.Category.Name,
                IsActive = item.IsActive,
                IsAiGenerated = item.IsAiGenerated
            })
            .FirstOrDefaultAsync();
    }

    public async Task<CourseImageLibraryItemDto> AddAsync(
        int categoryId,
        string fileName,
        string imageUrl,
        bool isAiGenerated)
    {
        var item = new CourseImageLibraryItem
        {
            CategoryId = categoryId,
            FileName = fileName.Trim(),
            ImageUrl = imageUrl.Trim(),
            IsActive = true,
            IsAiGenerated = isAiGenerated
        };

        Context.CourseImageLibraryItems.Add(item);
        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id)
            ?? throw new InvalidOperationException("Nie udalo sie pobrac zapisanego zdjecia.");
    }

    public async Task<CourseImageLibraryItemDto?> UpdateAsync(int id, int categoryId, bool isActive)
    {
        var item = await Context.CourseImageLibraryItems
            .FirstOrDefaultAsync(image => image.Id == id && !image.IsDeleted);

        if (item is null)
        {
            return null;
        }

        item.CategoryId = categoryId;
        item.IsActive = isActive;

        await Context.SaveChangesAsync();

        return await GetByIdAsync(item.Id);
    }

    public async Task<bool> SoftDeleteAsync(int id)
    {
        var item = await Context.CourseImageLibraryItems
            .FirstOrDefaultAsync(image => image.Id == id && !image.IsDeleted);

        if (item is null)
        {
            return false;
        }

        item.IsDeleted = true;
        await Context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> CategoryExistsAsync(int categoryId)
    {
        return await Context.Categories
            .AnyAsync(category => category.Id == categoryId && !category.IsDeleted);
    }

    public async Task<CourseImageLibraryItemDto?> GetRandomActiveByCourseSubjectCategoryAsync(int courseId)
    {
        var categoryId = await Context.Courses
            .AsNoTracking()
            .Where(course => course.Id == courseId && !course.IsDeleted)
            .Select(course => course.Subject == null ? 0 : course.Subject.CategoryId)
            .FirstOrDefaultAsync();

        if (categoryId <= 0)
        {
            return null;
        }

        var images = await Context.CourseImageLibraryItems
            .AsNoTracking()
            .Where(item =>
                !item.IsDeleted &&
                item.IsActive &&
                item.CategoryId == categoryId)
            .Select(item => new CourseImageLibraryItemDto
            {
                Id = item.Id,
                FileName = item.FileName,
                ImageUrl = item.ImageUrl,
                CategoryId = item.CategoryId,
                CategoryName = item.Category == null ? string.Empty : item.Category.Name,
                IsActive = item.IsActive,
                IsAiGenerated = item.IsAiGenerated
            })
            .ToListAsync();

        if (images.Count == 0)
        {
            return null;
        }

        return images[Random.Shared.Next(images.Count)];
    }
}
