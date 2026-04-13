using Sklep.Models.DTO.Courses;
using Sklep.Models.Requests.Courses;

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