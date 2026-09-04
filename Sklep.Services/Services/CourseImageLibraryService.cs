using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.CourseImages;
using Sklep.Models.Paging;
using Sklep.Models.Requests.CourseImages;

namespace Sklep.Services.Services;

public class CourseImageLibraryService : ICourseImageLibraryService
{
    private readonly ICourseImageLibraryRepository _repository;
    private readonly ICourseImageLibraryStorageService _storageService;

    public CourseImageLibraryService(
        ICourseImageLibraryRepository repository,
        ICourseImageLibraryStorageService storageService)
    {
        _repository = repository;
        _storageService = storageService;
    }

    public async Task<PagedResult<CourseImageLibraryItemDto>> GetListAsync(CourseImageLibraryListQuery query)
    {
        return await _repository.GetListAsync(query);
    }

    public async Task<CourseImageLibraryItemDto> UploadAsync(
        int categoryId,
        Stream content,
        string contentType,
        string originalFileName)
    {
        if (!await _repository.CategoryExistsAsync(categoryId))
        {
            throw new InvalidOperationException("Wybrana kategoria nie istnieje.");
        }

        var imageUrl = await _storageService.SaveImageAsync(
            categoryId,
            content,
            contentType,
            originalFileName);

        return await _repository.AddAsync(
            categoryId,
            Path.GetFileName(originalFileName),
            imageUrl,
            isAiGenerated: false);
    }

    public async Task<CourseImageLibraryItemDto?> UpdateAsync(int id, int categoryId, bool isActive)
    {
        if (id <= 0)
        {
            throw new InvalidOperationException("Identyfikator zdjecia jest nieprawidlowy.");
        }

        if (!await _repository.CategoryExistsAsync(categoryId))
        {
            throw new InvalidOperationException("Wybrana kategoria nie istnieje.");
        }

        return await _repository.UpdateAsync(id, categoryId, isActive);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var image = await _repository.GetByIdAsync(id);
        if (image is null)
        {
            return false;
        }

        var deleted = await _repository.SoftDeleteAsync(id);
        if (deleted)
        {
            await _storageService.TryDeleteImageAsync(image.ImageUrl);
        }

        return deleted;
    }
}
