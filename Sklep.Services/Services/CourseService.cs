using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;

namespace Sklep.Services.Services;

public class CourseService : ICourseService
{
    private readonly ICourseRepository _courseRepository;
    private readonly ICourseImageStorageService _courseImageStorageService;

    public CourseService(
        ICourseRepository courseRepository,
        ICourseImageStorageService courseImageStorageService)
    {
        _courseRepository = courseRepository;
        _courseImageStorageService = courseImageStorageService;
    }

    public async Task<IList<CourseListItemDto>> GetCourseListAsync()
    {
        return await _courseRepository.GetCourseListAsync();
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

    public async Task<IList<PublicCourseListItemDto>> GetPublicCourseListAsync(
        int? categoryId,
        bool? promoted,
        string? search)
    {
        return await _courseRepository.GetPublicCourseListAsync(categoryId, promoted, search);
    }

    public async Task<PublicCourseDetailDto?> GetPublicCourseByIdAsync(int id)
    {
        return await _courseRepository.GetPublicCourseByIdAsync(id);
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
}
