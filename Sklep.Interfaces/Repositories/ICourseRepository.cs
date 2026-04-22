using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;

namespace Sklep.Interfaces.Repositories;

public interface ICourseRepository
{
    Task<IList<CourseDto>> GetAllAsync();
    Task<CourseDto?> GetByIdAsync(int id);
    Task CreateAsync(CreateCourseRequest request);
    Task UpdateAsync(UpdateCourseRequest request);
    Task DeleteAsync(int id);
}
