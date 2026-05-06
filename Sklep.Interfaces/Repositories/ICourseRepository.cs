using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;

namespace Sklep.Interfaces.Repositories;

public interface ICourseRepository
{
    Task<IList<CourseListItemDto>> GetAllAsync();
    Task<CourseFormDto?> GetByIdAsync(int id);
    Task<CourseFormDto> CreateAsync(CreateCourseRequest request);
    Task<CourseFormDto?> UpdateAsync(UpdateCourseRequest request);
    Task DeleteAsync(int id);
}
