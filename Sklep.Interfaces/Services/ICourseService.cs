using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;

namespace Sklep.Interfaces.Services
{
    public interface ICourseService
    {
        Task<IList<CourseListItemDto>> GetAllCourses();
        Task<CourseFormDto?> GetCourse(int id);
        Task<CourseFormDto> CreateCourse(CreateCourseRequest request);
        Task<CourseFormDto?> UpdateCourse(UpdateCourseRequest request);
        Task DeleteCourse(int id);
    }
}
