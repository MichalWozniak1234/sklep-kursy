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

    public async Task<IList<CourseDto>> GetAllCourses()
    {
        return await _courseRepository.GetAllAsync();
    }

    public async Task<CourseDto?> GetCourse(int id)
    {
        return await _courseRepository.GetByIdAsync(id);
    }

    public async Task CreateCourse(CreateCourseRequest request)
    {
        await _courseRepository.CreateAsync(request);
    }

    public async Task UpdateCourse(UpdateCourseRequest request)
    {
        await _courseRepository.UpdateAsync(request);
    }

    public async Task DeleteCourse(int id)
    {
        await _courseRepository.DeleteAsync(id);
    }
}
