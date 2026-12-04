using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Course;
using Sklep.Models.Paging;
using Sklep.Models.Requests.Course;

namespace Sklep.Services.Services;

public class CourseService : ICourseService
{
    private readonly ICourseRepository _courseRepository;
    private readonly ICourseAiImageService _courseAiImageService;
    private readonly ICourseImageLibraryRepository _courseImageLibraryRepository;
    private readonly ICourseImageLibraryStorageService _courseImageLibraryStorageService;
    private readonly ICourseImageStorageService _courseImageStorageService;

    public CourseService(
        ICourseRepository courseRepository,
        ICourseAiImageService courseAiImageService,
        ICourseImageLibraryRepository courseImageLibraryRepository,
        ICourseImageLibraryStorageService courseImageLibraryStorageService,
        ICourseImageStorageService courseImageStorageService)
    {
        _courseRepository = courseRepository;
        _courseAiImageService = courseAiImageService;
        _courseImageLibraryRepository = courseImageLibraryRepository;
        _courseImageLibraryStorageService = courseImageLibraryStorageService;
        _courseImageStorageService = courseImageStorageService;
    }

    public async Task<PagedResult<CourseListItemDto>> GetCourseListAsync(CourseListQuery query)
    {
        return await _courseRepository.GetCourseListAsync(query);
    }

    public async Task<IList<CourseListItemDto>> GetCourseLookupListAsync()
    {
        return await _courseRepository.GetCourseLookupListAsync();
    }

    public async Task<IList<CoursePickerDto>> GetCoursePickerItemsAsync()
    {
        return await _courseRepository.GetCoursePickerItemsAsync();
    }

    public async Task<CourseFormDto?> GetCourseFormByIdAsync(int id)
    {
        return await _courseRepository.GetCourseFormByIdAsync(id);
    }

    public async Task<CourseFormDto> CreateCourseAsync(CreateCourseRequest request)
    {
        return await _courseRepository.CreateCourseAsync(request);
    }

    public async Task<CourseFormDto?> UpdateCourseAsync(UpdateCourseRequest request)
    {
        return await _courseRepository.UpdateCourseAsync(request);
    }

    public async Task DeleteCourseAsync(int id)
    {
        await _courseRepository.DeleteCourseAsync(id);
    }

    public async Task<bool> IsCodeUniqueAsync(string code, int? excludeCourseId)
    {
        return await _courseRepository.IsCodeUniqueAsync(code, excludeCourseId);
    }

    public async Task<PagedResult<PublicCourseListItemDto>> GetPublicCourseListAsync(PublicCourseListQuery query)
    {
        return await _courseRepository.GetPublicCourseListAsync(query);
    }

    public async Task<PublicCourseDetailDto?> GetPublicCourseByIdAsync(int id)
    {
        return await _courseRepository.GetPublicCourseByIdAsync(id);
    }

    public async Task<IList<PublicCourseScheduleItemDto>> GetPublicCourseScheduleByIdAsync(int id)
    {
        return await _courseRepository.GetPublicCourseScheduleByIdAsync(id);
    }

    public async Task<CourseFormDto?> UploadCourseImageAsync(
        int courseId,
        Stream content,
        string contentType,
        string originalFileName)
    {
        var course = await _courseRepository.GetCourseFormByIdAsync(courseId);
        if (course is null)
        {
            return null;
        }

        var imageUrl = await _courseImageStorageService.SaveCourseImageAsync(
            courseId,
            content,
            contentType,
            originalFileName);

        var updated = await _courseRepository.UpdateCourseImageUrlAsync(courseId, imageUrl);
        if (!updated)
        {
            return null;
        }

        await _courseImageStorageService.TryDeleteCourseImageAsync(course.ImageUrl);
        return await _courseRepository.GetCourseFormByIdAsync(courseId);
    }

    public async Task<CourseFormDto?> DeleteCourseImageAsync(int courseId)
    {
        var course = await _courseRepository.GetCourseFormByIdAsync(courseId);
        if (course is null)
        {
            return null;
        }

        if (string.IsNullOrWhiteSpace(course.ImageUrl))
        {
            return course;
        }

        await _courseImageStorageService.TryDeleteCourseImageAsync(course.ImageUrl);

        var updated = await _courseRepository.UpdateCourseImageUrlAsync(courseId, null);
        if (!updated)
        {
            return null;
        }

        return await _courseRepository.GetCourseFormByIdAsync(courseId);
    }

    public async Task<CourseFormDto?> SelectCourseImageFromLibraryAsync(int courseId, int imageId)
    {
        var course = await _courseRepository.GetCourseFormByIdAsync(courseId);
        if (course is null)
        {
            return null;
        }

        var image = await _courseImageLibraryRepository.GetByIdAsync(imageId);
        if (image is null || !image.IsActive)
        {
            throw new InvalidOperationException("Wybrane zdjecie nie jest dostepne.");
        }

        var updated = await _courseRepository.UpdateCourseImageUrlAsync(courseId, image.ImageUrl);
        if (!updated)
        {
            return null;
        }

        await _courseImageStorageService.TryDeleteCourseImageAsync(course.ImageUrl);
        return await _courseRepository.GetCourseFormByIdAsync(courseId);
    }

    public async Task<CourseFormDto?> RandomizeCourseImageFromSubjectCategoryAsync(int courseId)
    {
        var course = await _courseRepository.GetCourseFormByIdAsync(courseId);
        if (course is null)
        {
            return null;
        }

        var image = await _courseImageLibraryRepository.GetRandomActiveByCourseSubjectCategoryAsync(courseId);
        if (image is null)
        {
            throw new InvalidOperationException("Brak aktywnych zdjec w kategorii tego przedmiotu.");
        }

        var updated = await _courseRepository.UpdateCourseImageUrlAsync(courseId, image.ImageUrl);
        if (!updated)
        {
            return null;
        }

        await _courseImageStorageService.TryDeleteCourseImageAsync(course.ImageUrl);
        return await _courseRepository.GetCourseFormByIdAsync(courseId);
    }

    public async Task<CourseFormDto?> GenerateCourseAiImageAsync(int courseId)
    {
        var course = await _courseRepository.GetCourseFormByIdAsync(courseId);
        if (course is null)
        {
            return null;
        }

        var context = await _courseRepository.GetCourseImageGenerationContextAsync(courseId);
        if (context is null)
        {
            return null;
        }

        if (context.CategoryId <= 0)
        {
            throw new InvalidOperationException("Kurs nie ma kategorii przedmiotu potrzebnej do zapisania obrazu.");
        }

        var imageBytes = await _courseAiImageService.GenerateImageAsync(context);
        await using var stream = new MemoryStream(imageBytes);

        var fileName = $"ai-course-{courseId}-{DateTime.UtcNow:yyyyMMddHHmmss}.png";
        var imageUrl = await _courseImageLibraryStorageService.SaveImageAsync(
            context.CategoryId,
            stream,
            "image/png",
            fileName);

        await _courseImageLibraryRepository.AddAsync(
            context.CategoryId,
            fileName,
            imageUrl,
            isAiGenerated: true);

        var updated = await _courseRepository.UpdateCourseImageUrlAsync(courseId, imageUrl);
        if (!updated)
        {
            return null;
        }

        await _courseImageStorageService.TryDeleteCourseImageAsync(course.ImageUrl);
        return await _courseRepository.GetCourseFormByIdAsync(courseId);
    }

    public async Task<CourseStatusSyncResultDto> SyncStatusesBySemesterAsync()
    {
        return await _courseRepository.SyncStatusesBySemesterAsync();
    }
}
