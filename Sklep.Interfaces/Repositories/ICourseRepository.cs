using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;

namespace Sklep.Interfaces.Repositories;

public interface ICourseRepository
{
    Task<IList<CourseDto>> GetAllAsync();
    Task<CourseDto?> GetByIdAsync(int id);
    Task<CourseDto> CreateAsync(CreateCourseRequest request);
    Task<CourseDto?> UpdateAsync(UpdateCourseRequest request);
    Task DeleteAsync(int id);
}
