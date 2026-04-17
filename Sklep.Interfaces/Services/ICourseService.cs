using Sklep.Models.DTO.Course;
using Sklep.Models.Requests.Course;

namespace Sklep.Interfaces.Services
{
    public interface ICourseService
    {
        Task<IList<CourseDto>> GetAllCourses();
        Task<CourseDto?> GetCourse(int id);
        Task CreateCourse(CreateCourseRequest request);
        Task UpdateCourse(UpdateCourseRequest request);
        Task DeleteCourse(int id);
    }
}
