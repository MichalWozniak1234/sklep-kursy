using System.Collections.Generic;
using System.Threading.Tasks;
using Sklep.Data.Data.Sklep;

namespace Sklep.Interfaces.Services
{
    public interface ICourseService
    {
        Task<IList<Course>> GetAllCourses();

        Task<Course?> GetCourse(int id);

        Task AddCourse(Course course);

        Task EditCourse(Course course);

        Task DeleteCourse(int id);
    }
}
