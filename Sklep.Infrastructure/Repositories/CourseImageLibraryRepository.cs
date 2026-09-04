using Microsoft.EntityFrameworkCore;
using Sklep.Data.Data;
using Sklep.Data.Data.Sklep;
using Sklep.Infrastructure.Abstrakcja;
using Sklep.Interfaces.Repositories;
using Sklep.Models.DTO.CourseImages;
using Sklep.Models.Paging;
using Sklep.Models.Requests.CourseImages;

namespace Sklep.Infrastructure.Repositories;

public class CourseImageLibraryRepository : BaseRepository, ICourseImageLibraryRepository
{
    public CourseImageLibraryRepository(SklepDbContext context) : base(context) { }

    public async Task<PagedResult<CourseImageLibraryItemDto>> GetListAsync(CourseImageLibraryListQuery query)
    {
        query.Normalize();

        var filtered = ApplyListFilters(Context.CourseImageLibraryItems.AsNoTracking(), query);
        var totalCount = await filtered.CountAsync();
        var items = await ApplyListSort(filtered, query)
            .Skip(query.Skip)
            .Take(query.PageSize)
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

        return PagedResult<CourseImageLibraryItemDto>.Create(items, query.Page, query.PageSize, totalCount);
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

    private static IQueryable<CourseImageLibraryItem> ApplyListFilters(
        IQueryable<CourseImageLibraryItem> items,
        CourseImageLibraryListQuery query)
    {
        items = items.Where(item => !item.IsDeleted);

        if (query.CategoryId is > 0)
        {
            items = items.Where(item => item.CategoryId == query.CategoryId.Value);
        }

        if (query.IsActive.HasValue)
        {
            items = items.Where(item => item.IsActive == query.IsActive.Value);
        }

        var search = query.Search?.Trim() ?? string.Empty;
        if (search.Length < 3)
        {
            return items;
        }

        return items.Where(item =>
            item.FileName.Contains(search) ||
            (item.Category != null && item.Category.Name.Contains(search)));
    }

    private static IQueryable<CourseImageLibraryItem> ApplyListSort(
        IQueryable<CourseImageLibraryItem> items,
        CourseImageLibraryListQuery query)
    {
        var descending = !string.Equals(query.SortDirection, "asc", StringComparison.OrdinalIgnoreCase);

        return query.SortKey.ToLowerInvariant() switch
        {
            "filename" => descending
                ? items.OrderByDescending(item => item.FileName)
                : items.OrderBy(item => item.FileName),
            "categoryname" => descending
                ? items.OrderByDescending(item =>
                    item.Category == null ? string.Empty : item.Category.Name)
                : items.OrderBy(item =>
                    item.Category == null ? string.Empty : item.Category.Name),
            _ => descending
                ? items.OrderByDescending(item => item.Id)
                : items.OrderBy(item => item.Id)
        };
    }
}
