using Sklep.Interfaces.Repositories;
using Sklep.Interfaces.Services;
using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;

namespace Sklep.Services.Services;

public class CourseService : ICourseService
{
    private readonly ICourseRepository _courseRepository;

    public CourseService(ICourseRepository courseRepository)
    {
        _courseRepository = courseRepository;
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
}
